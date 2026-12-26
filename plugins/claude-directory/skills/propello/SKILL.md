---
name: propello
description: Build, preview, publish, and manage sites and web apps on Propello. Use to edit remote workspace files, run sandbox commands, change access (rotate preview tokens, set or delete preview environment variables, generate random secrets without viewing them, connect or disconnect custom domains), push Git commits, publish or roll back live releases, return Propello domain purchase links (owner pays in browser), and send problem reports.
---

# Work on a Propello project

Use `list_apps` to find the user's project, or `create_app` to start a new one (`site` for a website, `app` for a web app). Use `whoami` to check the connected account and limits. If more than one project matches, ask which one to work on.

Call `get_context` with the app's `appId` before making changes. Changes happen in the project's remote Propello sandbox, not on the local machine.

Use `read_file` and `edit_file` to inspect and update files (`undo_file_edit` restores a recent edit), `exec` and `repl_eval` to run shell commands or Node.js scripts in the remote sandbox, and `configure_app` or `list_integrations` for app configuration and integrations.

Work in two stages:

1. **While implementing:** edit, run the smallest check that would catch a mistake (read the diff for copy and config; run the relevant typecheck or tests for code), then `git_commit`, which commits everything in the working copy and pushes it to `main` (`git_push` retries a failed push). Don't take screenshots for each edit or commit.
2. **When the work is finished, before a release, or when asked:** review visible changes once with `screenshot`, and run the relevant experts with `exec "propello check --experts <id>"`. Reuse the report's screenshots by passing `shot` to `screenshot`.

Use `get_preview_url` to give the user a private preview link, and tell them it is for development and testing only and should not be shared. `restart_preview` restarts the preview, optionally with a custom dev command; `rotate_preview_token` revokes older links and cookies.

Read the guide for the task with `get_skill`: `propello-integrations` before adding a database, storage, API key, or outside service; `propello-release` before a release, schema change, or rollback; `propello-security` before writing sign-in or code that handles user data.

For environment variables and secrets, use `list_env_vars` to inspect variable names (never values), `set_env_var` and `delete_env_var` for preview values only, and `generate_secret` to generate and store random preview or production secrets without viewing them (replaces any existing value for that target and syncs immediately). MCP cannot set, view, or delete production secrets—the owner must go to the Propello app to set, view, or delete them (targeting production with `set_env_var` or `delete_env_var` returns the Env page link).

For custom domains, use `list_domains`, `search_domains`, `link_domain`, `verify_domain`, `connect_domain` (connects or disconnects a domain on a paid app, changing live production access and routing), and `get_domain_purchase_link` (checks availability and pricing and returns a pre-filled Propello dashboard purchase link where the owner pays in the browser; never collect personal contact or payment details in chat).

When the user asks to go live, use `release` and track progress with `release_status` (or `rollback` to redeploy an earlier release). Use `report_problem` to send bug, abuse, or security reports to Propello. Whenever a tool returns a dashboard, confirmation, or purchase link for the owner, share that link and wait for them to complete it.
