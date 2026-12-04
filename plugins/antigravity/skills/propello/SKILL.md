---
name: propello
description: "How to work on a Propello site or web app through the Propello MCP server. Use whenever the user mentions Propello, a propello.space app, or an app id like app_…, and before any other propello-* skill."
metadata:
  author: Propello
  skills-version: 0.2.0
---

# Working on Propello

Propello builds and hosts two kinds of app on Cloudflare: a **site** (Astro: pages, blog, marketing; built for
search and AI assistants) and a **web app** (TanStack Start: sign-in, data, files, payments). You work on them through
the Propello MCP tools. The owner watches and approves in the Propello dashboard.

## The app is not on this machine

Each app's code is a git working copy in a sandbox in the cloud. Your own file, shell and browser tools don't reach
it. Use these instead:

| To | Use |
|---|---|
| Know where things stand | `get_context { appId }`: AGENTS.md, propello.json, git state, missing env vars, the last release, the preview URL, the next step. Call it first, and again after a release. |
| Read and edit files | `read_file`, `edit_file` (exact text replacement). For many files, `exec` with `rg`, `ls`, `git diff`. |
| Run commands | `exec` (cwd is the repo root): `pnpm test`, `pnpm typecheck`, `pnpm add x`, `propello check`, `git status`. |
| Data work and multi-step scripts | `repl_eval` (Node, state kept between calls). |
| See it | `get_preview_url` (a private URL with a token), `screenshot { path, width: 390 }` and `width: 1440`. |
| Save work | `git_commit` (commits and pushes). Only pushed commits can be released. |
| Change what the platform provides | `configure_app` (propello.json: env, integrations, release steps). See `propello-integrations`. |
| Ship | `release`, then poll `release_status`. See `propello-release`. |

Don't clone the repo, install Propello tools locally, or write files on this machine for the app. Full MCP tool reference: [propello.app/docs/reference/mcp-tools](https://propello.app/docs/reference/mcp-tools).

## The loop

1. `get_context` → read AGENTS.md and `nextStep`.
2. Make the change with `edit_file` / `exec`.
3. Check it: `get_preview_url`, `screenshot` at phone and desktop widths, `exec "pnpm test"`, and
   `exec "propello check --experts <id>"` for the area you touched (it prints a summary; the full report is
   `.propello/report/report.json`).
4. `git_commit` with a message that says why.
5. When the owner wants it live: `release`, poll `release_status`, and tell the owner the result.

## The owner

The owner usually isn't technical. Tell them what changed and why, in plain words, and show screenshots rather than
describing CSS. Never ask them to paste a password, API key or token into the chat. Some actions are theirs alone, and
the tools return a link instead of doing them: production secrets, confirming a release that needs it, removing an
integration, deleting an app, restoring a database. Give them the link and say what they'll be asked; don't look for
a way around it.

## Which skill next

- Building a site: `propello-site`, then the experts it names (copywriting, frontend-design, seo-audit, ai-seo, …).
- Building a web app: `propello-app`, and `propello-security` / `propello-data` before releasing.
- A database, file storage, a secret, rate limits, Turnstile, or a third-party service (Stripe, Resend): `propello-integrations`.
- Releasing, migrations, release steps, rollback: `propello-release`.

If this plugin's `skills-version` is older than `get_context`'s `skillsVersion`, tell the owner to update the
Propello plugin.
