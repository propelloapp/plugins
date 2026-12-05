# Propello for Claude

Build, preview, publish, and roll back Propello sites and web apps via the Propello MCP server: edit files, run sandbox commands, set or delete env vars and secrets, rotate preview access links, and send problem reports.

## Install

In a Claude Code session, run:

```
/plugin marketplace add propelloapp/plugins
/plugin install propello@propello
```

Open `/mcp` in Claude Code to sign in to Propello.

In Claude chat or Cowork, install Propello from the directory (or open **Customize → Plugins → Add → Add marketplace** and add `propelloapp/plugins`), then connect Propello under **Connectors** on the plugin's page. After signing in, ask Claude to check which Propello account is connected.

## What the Propello MCP server can do

This plugin connects to the hosted Propello MCP server at `https://app.propello.app/mcp`. After you sign in with OAuth, Claude can use its tools to:

- **Inspect your account and projects (read-only):** View your signed-in account, list projects, inspect project context, read workspace files, load Propello how-to skills, view configured integrations, list environment variable names (never values), and check release status (`whoami`, `list_apps`, `get_app`, `get_context`, `read_file`, `get_skill`, `list_integrations`, `list_env_vars`, `release_status`).
- **Create, edit, and run commands in a remote sandbox:** Create new Astro sites or TanStack Start web apps (`create_app`), create or edit text files (`edit_file`), restore a recent edit (`undo_file_edit`), update `propello.json` (`configure_app`), and run shell commands or stateful Node.js scripts inside the app's isolated cloud sandbox without production credentials (`exec`, `repl_eval`).
- **Preview and visually verify changes:** Open private preview URLs (`get_preview_url`), capture preview screenshots (`screenshot`), restart the dev server (`restart_preview`), and invalidate older preview links (`rotate_preview_token`).
- **Manage environment variables and secrets:** Set preview environment variables (`set_env_var`), generate random secrets without exposing values in chat (`generate_secret`), and delete environment variables for an explicit target (`delete_env_var`). Custom production secrets are owner-only in the Propello dashboard.
- **Commit and push code:** Stage, commit, and push workspace changes to `main` in your project's remote Git repository (`git_commit`, `git_push`).
- **Publish and roll back live releases:** Start a release that builds, checks, and **publishes** your site or web app live to the public web (`release`), or **roll back** to a previous release (`rollback`). Releases requiring owner approval pause and return a confirmation link for you to review and approve in the browser.
- **Send problem reports:** Submit bug, abuse, or security reports to Propello (`report_problem`).

## Data & scope

Tool arguments, file edits, and sandbox commands are sent to `https://app.propello.app/mcp` under your authenticated Propello account. The MCP server does not initiate payments, delete apps, remove live integrations, or accept custom production credentials—those actions remain owner-only in the Propello web dashboard.

[Documentation](https://propello.app/docs) · [Support](https://propello.app/about#contact) · [Privacy policy](https://propello.app/privacy) · [Terms of service](https://propello.app/terms)
