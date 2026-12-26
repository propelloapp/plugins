---
name: propello-release
description: "Release a Propello app, change its database schema and migrations safely, edit its release steps, and roll back. Use before calling release or editing a schema or migration, when a release is blocked or needs confirmation, when fixing data/... findings, or when production is broken."
metadata:
  author: Propello
---

# Releasing on Propello

Sites and web apps release the same way. Propello builds a pushed commit with the app's own steps (`release` in
`propello.json`). Around them it always adds: validation, a plan, creating new integrations, a database bookmark before
any data change, a private candidate with a smoke test, and an automatic rollback if the live health check fails.

## Release

1. Finish the review in `propello`, then `git_commit`. `get_context` should show nothing unpushed.
2. Call `release`, then `release_status` with its `releaseId` and `waitSeconds: 45`, again until it settles.
3. Act on the status:

| Status | What to do |
|---|---|
| `blocked` | Fix each entry in `blockers`, commit, release again. For a missing production env var, give the owner the Env page link. |
| `needs_confirmation` | Give the owner `confirmationUrl` and say what they're confirming: a breaking migration, a changed step list, a new job's first run, or a new type of integration. You can't confirm it. |
| `failed` | Read the failed step's log, fix it, release again. The live app hasn't changed. |
| `rolled_back` | The new version failed its health check and the previous one is live again. Read the log, fix it, release again. |
| `live` | Tell the owner, with the address. |

## Schema changes and migrations

During a release, and after a rollback, the old code runs on the new schema. These rules keep that safe:

1. **Migrations only move forward.** Change the schema, generate the migration, read the SQL, and commit it with the code
   that uses it. Never edit, rename, or delete one that was released: the release is blocked (`edited_migration`). Write a
   new one instead.
2. **Expand, then contract.** In one release, add the new column (nullable or with a default) and backfill it. In the next,
   stop using the old one. Drop it in a third.
3. **Know what is breaking:** a drop, a rename, a `DELETE`, `NOT NULL` without a default, and the table rebuild that
   drizzle-kit generates for SQLite. The owner has to confirm these. Before releasing, tell them what it changes and that
   undoing it means restoring the database.
4. **Watch for cascades.** Dropping or rebuilding a table is blocked (`cascade_delete`) if existing rows point to it with
   `ON DELETE CASCADE` or `SET NULL`, because those rows would change too.
5. **Every `DELETE` and `UPDATE` has a `WHERE`.**
6. **Every `.references()` column has an index.** A unique index or primary key also counts. Adding one later is safe.
7. **Large backfills go in a `job` step** in bounded batches, not in the migration.

The app's AGENTS.md has the commands for generating migrations and applying them in preview. On release, the `d1.migrate`
step applies the pending ones. `exec "propello check --experts data"` reports `data/...` findings with the file and line.

## Release steps

`release` is an ordered list of at most 20 steps, each with an `id` and a `reason`. Change it in `propello.json` with
`edit_file`, which returns an `error` if the file isn't valid. The owner confirms any change on the next release.

- **`run`**: a command in the sandbox, with no production credentials. The build (with `artifact`) and `propello check`
  (with `report`) are `run` steps. They come before all other steps.
- **`use`**: a Propello primitive. In order: `d1.migrate` (`with: { binding }`), `deploy.candidate`, `smoke`
  (`with: { paths }`, up to 10 routes that must answer), and `switch`, which makes the candidate live and is always last.
- **`job`**: a `POST` to a route under `/__propello/jobs/` on the candidate, placed between `deploy.candidate` and `smoke`.

A job route must:

- compare the Bearer token in `Authorization` with the runtime `JOBS_SECRET` in constant time, and answer 404 if it's wrong
- finish within 30 seconds on production data (assume 100 times what preview has)
- be safe to run twice, and work in bounded batches (`LIMIT`). A backfill that doesn't finish continues in the next release.

## When production is broken

- **Fix forward** by default: fix the cause and release again. It keeps all data.
- **`rollback`** to an earlier release when users are affected now and the fix will take time. It redeploys that release's
  code in seconds and leaves the database as it is.
- **Restore the database** only if a breaking migration came after that release. `rollback` is then refused and returns a
  dashboard link. It's the owner's decision: it loses everything written since, and doesn't undo outside services such as
  Stripe.

## Reference

- `references/release-reference.md`: primitives, states, blockers, and limits.
- `references/propello-json.md`: the structure of `propello.json`, with an example.
- [Release and roll back an app](https://propello.app/docs/build/releases): a guide to share with the owner.
