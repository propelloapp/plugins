---
name: propello
description: "How to work on a Propello site or web app through the Propello MCP server. Use whenever the user mentions Propello, a propello.space app, or an app id like app_…, and before any other propello-* skill."
metadata:
  author: Propello
  skills-version: 0.2.9
---

# Working on Propello

Propello builds and hosts two kinds of project: a **site** (pages, blog, marketing; built for search and AI
assistants) and a **web app** (sign-in, data, files, payments). Check the app's `AGENTS.md` (via `get_context`) for its
framework, scripts, and file layout. You work on them through the Propello MCP tools. The owner watches and approves in
the Propello dashboard.

## The app is not on this machine

Each app's code is a git working copy in a sandbox in the cloud. Your own file, shell and browser tools don't reach
it. Use these instead:

| To | Use |
|---|---|
| Know where things stand | `get_context { appId }`: AGENTS.md, propello.json, git state, missing env vars, the last release, the preview URL, the next step. Call it first, and again after a release. |
| Read and edit files | `read_file` (reads files and lists directories; omit `path` or pass `"."` for repo root), `edit_file` (exact text replacement). Use `undo_file_edit` with the returned checkpoint to restore a recent replacement. Use `exec` with `rg`, `ls`, or `git diff` for searches across many files. |
| Run commands | `exec` (cwd is the repo root): `pnpm test`, `pnpm typecheck`, `pnpm add x`, `propello check`, `git status`. |
| Data work and multi-step scripts | `repl_eval` (Node, state kept between calls). |
| Preview | `get_preview_url` starts a stopped preview and returns its private link and status. **Always tell the user preview links are for development and testing use only and not for sharing** (they require the temporary `?pt=` access token; use `release` for a shareable live URL). Use `restart_preview` to restart it, `rotate_preview_token` to invalidate a leaked link, and `screenshot` for visual verification. |
| Save work | `git_commit` (commits and pushes), `git_push` (retry push). Only pushed commits can be released. |
| Change what the platform provides | `configure_app` (propello.json: env, integrations, release steps). See `propello-integrations`. |
| Ship | `release`, then poll `release_status`. See `propello-release`. |
| Custom domains | `list_domains` (omit `domainId` to list, pass `domainId` for live DNS instructions), `search_domains`, `link_domain`, `verify_domain`, `connect_domain`, and `get_domain_purchase_link` (returns a pre-filled Propello dashboard purchase link—never collect address, phone, or payment details in chat). |

Don't clone the repo, install Propello tools locally, or write files on this machine for the app. Full MCP tool reference: [propello.app/docs/reference/mcp-tools](https://propello.app/docs/reference/mcp-tools).

## The loop

1. `get_context` → read AGENTS.md and `nextStep`.
2. Make the requested edits, then do one verification pass. Use the smallest check that can catch a regression.
   Review the diff for simple copy or config edits. Run the relevant tests or typecheck for code changes and
   exercise changed behavior in the preview when necessary.
3. For visible UI changes, take one set of screenshots of the affected pages after the edits. Use phone and
   desktop widths when responsive layout matters, and reuse any suitable screenshots from the check report.
   Run the relevant `propello check --experts <id>` for a requested audit or when it covers a risk the focused
   checks missed. If a fix changes a result, rerun the check it affects.
4. `git_commit` with a message that says why.
5. When the owner wants it live: `release`, poll `release_status`, and tell the owner the result.

## The owner

Tell the owner what changed and why in plain words. Share a screenshot when it helps them review a visible change. Never ask them to paste a password, API key, token, street address, phone number, or card details into the chat. When giving a preview link, remind them it is for development and testing use only and not for sharing. Some actions are theirs alone in the Propello app, and the tools return a link instead of doing them: setting, viewing, or deleting production env vars and secrets, buying a domain, confirming a release that needs it, removing an integration, deleting an app, restoring a database. (You can still generate random secrets with `generate_secret` without viewing them.) Give them the link and say what they'll be asked; don't look for a way around it.

An app can be shared. "The owner" in these skills is then the person you're working with, even if someone else created the app: they can do all of the above except buy a domain for it or delete it, which stay with its creator, as does paying for it. Everyone on the app shares one working copy. When `get_context` returns a `warning` that someone else's agent was just there, tell the person before you edit, and check `git status` before `git_commit`, which commits everything in it.

## Which skill next

- Building a site: `propello-site`, then the experts it names (copywriting, frontend-design, seo-audit, ai-seo, …).
- Building a web app: `propello-app`, and `propello-security` / `propello-data` before releasing.
- A database, file storage, a secret, rate limits, Turnstile, or a third-party service (Stripe, Resend): `propello-integrations`.
- Releasing, migrations, release steps, rollback: `propello-release`.

If this plugin's `skills-version` is older than `get_context`'s `skillsVersion`, tell the owner to update the
Propello plugin.
