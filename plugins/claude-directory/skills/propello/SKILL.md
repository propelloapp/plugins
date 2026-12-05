---
name: propello
description: Build, preview, publish, and roll back Propello Astro sites and TanStack Start web apps in the signed-in Propello account.
---

# Work on a Propello project

Use `list_apps` to find the user's project. If there is more than one plausible match, ask which one they mean. Use `create_app` when they ask for a new project. Choose `site` for an Astro website and `app` for a TanStack Start web app.

Call `get_context` with the app's `appId` before making changes. Follow the project's instructions, and call `get_skill` when a task calls for a Propello how-to guide (such as copywriting, SEO, design, integrations, or release checks). Changes live in the user's remote Propello sandbox, not on the local machine.

Use `read_file` and `edit_file` to inspect and edit files (`undo_file_edit` restores a recent replacement), `exec` for shell, test, git, and `propello` CLI commands, and `repl_eval` for stateful Node.js scripts. Use `configure_app` to update `propello.json`, `list_integrations` to inspect provisioned integrations, and `list_env_vars` / `set_env_var` / `generate_secret` / `delete_env_var` for environment variables (custom production values remain owner-only via the dashboard link).

Verify the requested change once after editing. For visible or interactive changes, use `get_preview_url` and `screenshot` to check the preview. Use `restart_preview` after fixing a preview crash, and `rotate_preview_token` if the user asks to revoke older links.

Use `git_commit` (and `git_push` if a push needs retrying) to save and push completed changes to `main`. When the user asks to publish live, use `release` and follow its status with `release_status` (use `rollback` to redeploy a superseded release). If Propello returns an owner confirmation link, give it to the user and wait for confirmation before calling the release finished.
