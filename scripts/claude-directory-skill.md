---
name: propello
description: Create and edit sites and web apps, manage or rotate preview access links, push Git commits, and publish releases live in the signed-in Propello account.
---

# Work on a Propello project

Use `list_apps` to find the user's project. If there is more than one plausible match, ask which one they mean. Use `create_app` when they ask for a new project. Choose `site` for an Astro website and `app` for a TanStack Start web app.

Call `get_context` with the app's `appId` before making changes. Follow the project's instructions, then use `read_file` and `edit_file` to work on its files. Use `list_integrations` to see the project's configured integrations. Changes are made in the user's remote Propello workspace.

Use `undo_file_edit` with the returned checkpoint if you need to restore a recent replacement. Verify the requested change once after editing. For visible or interactive changes, use `get_preview_url` to get the private link and check the preview. Use `restart_preview` after fixing a preview crash. If the user asks to revoke older links, use `rotate_preview_token`.

Use `git_commit` (and `git_push` if a push needs retrying) to save and push completed changes to `main`. When the user asks to publish live, use `release` and follow its status with `release_status`. If Propello returns an owner confirmation link, give it to the user and wait for confirmation before calling the release finished.
