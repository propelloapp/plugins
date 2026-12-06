---
name: propello
description: Build, preview, publish, and manage Astro sites and TanStack Start web apps on Propello.
---

# Work on a Propello project

Use `list_apps` to find the user's project, or `create_app` to start a new one (`site` for an Astro website, `app` for a TanStack Start web app). If more than one project matches, ask which one to work on.

Call `get_context` with the app's `appId` before making changes. Changes happen in the project's remote Propello workspace, not on the local machine.

Use `read_file` and `edit_file` to inspect and update files (`undo_file_edit` restores a recent edit), and `configure_app` or `list_integrations` for app configuration and integrations. Verify the requested change after editing. For visible or interactive changes, use `get_preview_url` and `screenshot` to check the preview (`restart_preview` restarts it, `rotate_preview_token` revokes older links). Remind the user that preview links are for development and testing only and should not be shared.

For custom domains, use `list_domains`, `search_domains`, `link_domain`, `verify_domain`, `connect_domain`, and `buy_domain`.

Use `git_commit` (and `git_push` if needed) to save changes to `main`. When the user asks to go live, use `release` and track progress with `release_status` (or `rollback` to redeploy an earlier release). Whenever a tool returns a dashboard, confirmation, or checkout link for the owner, share that link and wait for them to complete it.
