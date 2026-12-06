---
name: propello-release
description: "Release a Propello app, write its release steps and migrations safely, and roll back. Use before calling release, when a release is blocked or needs confirmation, when changing propello.json's release list, or when something went wrong in production."
metadata:
  author: Propello
---

# Releasing on Propello

Sites and web apps release the same way. A release builds a pushed commit through the app's own steps
(`propello.json` → `release`), with steps Propello always adds around them: the pinned commit, validation, a plan,
gates, creating integrations, a database bookmark before any data change, a private candidate and a smoke test before
switching, and an automatic rollback if the live health check fails.

## Releasing

1. `git_commit` (it pushes). `get_context` should show nothing unpushed.
2. `release { appId }` → poll `release_status` until it settles.
3. By status:
   - **blocked**: fix what `blockers` lists (often a required env var with no production value: give the owner the
     Env page link), commit, release again.
   - **needs_confirmation**: give the owner `confirmationUrl` and say in plain words what they're confirming (a
     breaking migration, a changed step list, a new job's first run, a new kind of integration). You can't confirm it.
   - **failed**: read the failed step's log, fix, release again. The live app is unchanged.
   - **rolled_back**: the new version failed its health check after going live and the previous one is back. Read
     the log, fix, release again.
   - **live**: tell the owner, with the address.

## Release steps

An ordered list; each has an `id` and a `reason`. Change it with `configure_app { release: [...] }` (owner confirms
any change to the list on the next release).

- `run`: a command in the sandbox, no credentials, at most 10 minutes. The build (`pnpm build`, with `artifact`) and
  `propello check` (with `report`) are `run` steps.
- `use`: a Propello primitive on this app's resources: `d1.migrate` (`with: { binding }`), `deploy.candidate`,
  `smoke` (`with: { paths }`, up to 10 routes that must answer), `switch` (makes the candidate live). Keep
  `deploy.candidate` → (optional `job` steps) → `smoke` → `switch` last.
- `job`: Propello sends a `POST` to a route under `/__propello/jobs/` on the candidate deployment (placed between
  `deploy.candidate` and `smoke`). Rules:
  - finish within 30 s on production-size data (assume 100× the preview's);
  - compare the `Authorization` header's Bearer token to the runtime `JOBS_SECRET` binding in constant time and answer 404 otherwise;
  - be safe to run twice, and work in bounded batches (`LIMIT`); a backfill that won't fit runs again next release.

At most 20 steps; a release takes at most 30 minutes. Full primitive list, limits, and `propello.json` structure: `references/platform-reference.md` and `references/propello-json.md`.

## Migrations

Old code runs on the new schema during a release and after a rollback, so **expand, then contract** (see `propello-data`).
Breaking migrations need the owner's confirmation; editing a released migration blocks the release.

## Rolling back

`rollback { appId, releaseId }` redeploys an earlier release's code (seconds). If breaking migrations came since,
code-only rollback is refused and the error has the dashboard link: restoring the database is the owner's decision,
and it loses data written since (it doesn't undo Stripe). Usually a fix-forward release is better: say so.

Share [Release and roll back an app](https://propello.app/docs/build/releases) when the owner needs to review a release or recovery options.
