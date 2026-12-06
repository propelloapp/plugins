---
trigger: model_decision
description: Work on a Propello site or web app through the Propello MCP server.
---

# Propello

Propello hosts sites and web apps. Each app's code lives in a remote sandbox, not on this machine: your own file and shell tools don't reach it. Read and edit files with `read_file` and `edit_file`, run commands with `exec`, run stateful scripts with `repl_eval`, commit with `git_commit`, preview with `get_preview_url` and `screenshot`, and ship with `release`. Before working on an app, call `get_context` with its appId: it returns the app's AGENTS.md, propello.json, git state, missing env vars, the last release, and the next step. Test sign-in, cookies, and redirects through the private link from `get_preview_url`. For absolute URLs and OAuth callbacks, use its origin (scheme, host, and port only; never include `?pt=`). Preview links are for development and testing use only, gated by a temporary `?pt=` access token (the browser exchanges it for a cookie and strips it from the address bar): always tell the user not to share preview links—the bare URL won't work for others, and sharing the tokenized link exposes the private preview and uses active workspace hours (use `rotate_preview_token` if a link is shared by mistake; ship with `release` for a shareable live URL). How-to guides are skills: use your Propello plugin's skills (start with `propello`). Some actions belong to the owner (production secrets, confirming a release, deleting an app, restoring a database): those tools return a link to give the owner. Don't work around them.
