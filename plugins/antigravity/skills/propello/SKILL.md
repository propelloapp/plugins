---
name: propello
description: Build, preview, publish, and manage sites and web apps on Propello. Use to edit remote workspace files, run sandbox commands, change access (rotate preview tokens, set or delete preview environment variables, generate random secrets without viewing them, connect or disconnect custom domains), push Git commits, publish or roll back live releases, return Propello domain purchase links (owner pays in browser), and send problem reports. Use when the user mentions Propello, a propello.space app, or an app id like app_…, including moving a site to Propello, adding a database, payments or sign-in, releasing, and rolling back.
---

# Work on a Propello project

Before working on a project, read `propello` with `get_skill`. The server has the current Propello guides, so use them over any installed copy.

Use `list_apps` to find the user's project, or `create_app` to start a new one (`site` for a website, `app` for a web app). Use `whoami` to check the connected account. If more than one project matches, ask which one to work on.

Call `get_context` with the app's `appId` before making changes. Changes happen in the project's remote Propello sandbox, not on the local machine.

Use `read_file` and `edit_file` to inspect and update files (including the app configuration in `propello.json`), `exec` and `repl_eval` to run shell commands or Node.js scripts in the remote sandbox, and `list_integrations` to see the app's integrations.

Work in two stages:

1. **While implementing:** edit, run the smallest check that would catch a mistake (read the diff for copy and config; run the relevant typecheck or tests for code), then `git_commit`, which commits everything in the working copy and pushes it to `main` (`git_push` retries a failed push). Don't take screenshots for each edit or commit.
2. **When the work is finished, before a release, or when asked:** review visible changes once with `screenshot`, and run `propello check` with `exec`.

Use `get_preview_url` to give the user a private preview link, and tell them it is for development and testing only and should not be shared. `restart_preview` restarts the preview, optionally with a custom dev command; `rotate_preview_token` revokes older links and cookies.

Read the guide for the task with `get_skill`: `propello-migrate` before moving an existing site or app to Propello; `propello-integrations` before adding a database, storage, API key, or outside service; `propello-release` before a release, schema change, or rollback; `propello-security` before writing sign-in or code that handles user data.

For environment variables and secrets, use `list_env_vars` to inspect variable names (never values), `set_env_var` and `delete_env_var` for preview values only, and `generate_secret` to generate and store random preview or production secrets without viewing them (replaces an existing preview value, but never an existing production one). MCP cannot set, view, or delete production secrets—the owner must go to the Propello app to set, view, or delete them on the Env page (`list_env_vars` returns the link).

For custom domains, use `list_domains`, `verify_domain`, `connect_domain` (connects a domain the user owns to an app or disconnects it, changing live production access and routing), and `search_domains` (checks availability and pricing and returns pre-filled Propello dashboard purchase links where the owner pays in the browser).

Never ask for a password, live API key, token, street address, phone number, or card details in chat.

For what plans cost, include, and limit, see https://propello.app/pricing. Don't answer from memory.

When the user asks to go live, use `release` and track progress with `release_status` (or `rollback` to redeploy an earlier release). Use `report_problem` to send bug, abuse, or security reports to Propello. Whenever a tool returns a dashboard, confirmation, or purchase link for the owner, share that link and wait for them to complete it.
