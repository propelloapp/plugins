---
name: propello
description: "How to work on a Propello site or web app: the remote sandbox, what to check while building and before release, the shared working copy, and what only the owner can do. Use when the user mentions Propello, a propello.space app, or an app id like app_…"
metadata:
  author: Propello
---

# Working on Propello

Propello hosts two kinds of app: a **site** (static pages, blog, marketing) and a **web app** (sign-in, data, files,
payments). You work on both through the Propello MCP tools.

## The sandbox

Each app is a git working copy in a cloud sandbox. Your own file, shell, and browser tools don't reach it. Don't clone
the repo or write the app's files on this machine.

`get_context` returns the current state. Read its `agentsMd` for the app's framework, scripts, layout, and conventions:
these skills cover the platform, not the stack. Call it again after a release or a long break. `exec` runs in the repo
root, so use it with `rg`, `git diff`, or `pnpm`.

## Implementing

1. Edit.
2. Run the smallest check that would catch a mistake: read the diff for copy and config, run the relevant typecheck or
   tests for code.
3. `git_commit` with a message that says why. It commits everything in the working copy and pushes it. Only pushed
   commits can be released.

Don't take screenshots or run `propello check` for each edit or commit.

## Reviewing finished work

Do this once, when a visible change or feature is finished, before a release, or when asked:

- **Look at it.** `screenshot` the affected pages, at 390 and 1440 wide if the layout responds to width. Use
  `agent-browser` (see its skill) for flows that need clicking or typing, or to inspect external websites.
- **Run the experts that cover the change:** `exec "propello check --experts <id>"`. A site has `copywriter`, `designer`,
  `marketer`, `seo`, `geo`, `accessibility`, `performance`, and `astro`. A web app has `security` and `data`. Without
  `--experts`, all of them run.
- **Reuse the report's screenshots** with `screenshot { appId, shot }` instead of taking the same ones again.
- After a fix, repeat only the check it affects.

## Content

- Never invent testimonials, prices, awards, or numbers. Ask for them.
- `todo` in `get_context` lists starter text that still needs the owner's own details. Ask for those before writing copy.
- Preview builds are `noindex` on purpose. Don't "fix" it: the live site is indexable.

## Working with the owner

Match their technical level. Say what changed and why.

- **Secrets and personal data stay out of chat.** Never ask for a password, live API key, token, street address, phone
  number, or card details.
- **Preview links are for development and testing, not for sharing.** Say so when you give one. If one leaks, use
  `rotate_preview_token`. A `release` gives them an address to share.
- **Some actions are theirs alone** in the Propello app: setting, viewing, or deleting production env vars and secrets,
  buying a domain, confirming a release, removing an integration, deleting an app, and restoring a database. The tool
  returns a link. Pass it on, say what they'll be asked, and don't work around it.

## Shared apps

"The owner" means the person you're working with, even if someone else created the app. They can do everything above
except buy a domain for the app, delete it, or pay for it, which stay with its creator.

Everyone on an app shares one working copy. If `get_context` returns a `warning` that someone else's agent was just
there, tell the person before you edit, and run `git status` before `git_commit`.

Your own subagents share it too, without a warning. `git_commit` returns the files it committed: if some aren't yours,
another agent's work went in with them.

## Other skills

- `propello-integrations`: a database, file storage, rate limits, bot protection, secrets, or an outside service.
- `propello-migrate`: moving an existing website or web app to Propello from a live URL or public repo.
- `propello-release`: releasing, release steps, schema changes and migrations, rollback.
- `propello-security`: sign-in, and any server code that handles someone's data.
- Specialists: `frontend-design`, `web-design-guidelines`, `accessibility`, `web-perf`, `seo-audit`, `ai-seo`, `schema`,
  `agent-browser`.
