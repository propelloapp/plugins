---
name: propello-data
description: "Change a Propello web app's database schema and migrations safely, and fix propello check's data findings. Use before editing src/db/schema.ts or a migration, or when a release says a migration is breaking."
metadata:
  author: Propello
---

# Data and migrations on Propello

Each app gets its own SQLite-compatible database (configured via the `d1` integration) accessed through Drizzle
(`src/db/schema.ts`, migrations in `migrations/`). A release applies pending migrations through its `d1.migrate` step,
after a bookmark, and asks the owner to confirm breaking ones. In preview, `pnpm dev` applies them to the local
SQLite database.

## The rules

1. **Migrations only move forward.** Change `src/db/schema.ts`, `exec "pnpm db:generate"`, read the new SQL with
   `read_file`, commit it with the code that uses it. Never edit one that was released: the release is blocked.
2. **Expand, then contract.** The old code runs on the new schema during a release and after a rollback. Add the new
   column (nullable or defaulted) and backfill in one release; stop using the old one in the next; drop it in a third.
   A drop, a rename, `NOT NULL` without a default and drizzle-kit's SQLite table rebuild are breaking.
3. **Every DELETE or UPDATE in a migration has a WHERE.**
4. **A reference gets an index.** A column with `.references()` needs `index("…").on(table.column)` (a unique
   index or primary key also counts).
5. **Backfills that might be large** go in a release `job` in bounded batches, not in the migration
   (`propello-release`).

## Fixing a finding

`exec "propello check --experts data"` lists `data/...` findings with the file and line.
- Released migration: don't edit it; write a new one (the reverse change or a backfill).
- Missing index: add it to the schema and generate; adding an index is additive.
- Breaking migration you mean to make: tell the owner in plain words what it changes, that the release will ask them
  to confirm, and that rolling back past it means restoring the database.
