---
name: propello
description: Build, preview, publish, and manage sites and web apps on Propello. Use to edit remote workspace files, run sandbox commands, change access (rotate preview tokens, set or delete preview environment variables, generate random secrets without viewing them, connect or disconnect custom domains), push Git commits, publish or roll back live releases, return Propello domain purchase links (owner pays in browser), and send problem reports.
---

# Work on a Propello project

Use `list_apps` to find the user's project, or `create_app` to start a new one (`site` for a website, `app` for a web app). Use `whoami` to check the connected account and limits. If more than one project matches, ask which one to work on.

Call `get_context` with the app's `appId` before making changes. Changes happen in the project's remote Propello sandbox, not on the local machine.

Use `read_file` and `edit_file` to inspect and update files (`undo_file_edit` restores a recent edit), `exec` and `repl_eval` to run shell commands or Node.js scripts in the remote sandbox, and `configure_app` or `list_integrations` for app configuration and integrations. Verify the requested change after editing. For visible or interactive changes, use `get_preview_url` and `screenshot` to check the preview (`restart_preview` restarts it, optionally with a custom dev command; `rotate_preview_token` revokes older links and cookies). Remind the user that preview links are for development and testing only and should not be shared.

For environment variables and secrets, use `list_env_vars` to inspect variable names (never values), `set_env_var` and `delete_env_var` for preview values only, and `generate_secret` to generate and store random preview or production secrets without viewing them (replaces any existing value for that target and syncs immediately). MCP cannot set, view, or delete production secrets—the owner must go to the Propello app to set, view, or delete them (targeting production with `set_env_var` or `delete_env_var` returns the Env page link).

For custom domains, use `list_domains`, `search_domains`, `link_domain`, `verify_domain`, `connect_domain` (connects or disconnects a domain on a paid app, changing live production access and routing), and `get_domain_purchase_link` (checks availability and pricing and returns a pre-filled Propello dashboard purchase link where the owner pays in the browser; never collect personal contact or payment details in chat).

Use `git_commit` (and `git_push` if needed) to commit and push changes to `main`. When the user asks to go live, use `release` and track progress with `release_status` (or `rollback` to redeploy an earlier release). Use `report_problem` to send bug, abuse, or security reports to Propello. Whenever a tool returns a dashboard, confirmation, or purchase link for the owner, share that link and wait for them to complete it.
