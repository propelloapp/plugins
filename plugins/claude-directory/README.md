# Propello for Claude

Create and edit Propello sites and web apps, manage and rotate preview access links, push Git commits, and publish releases live through the Propello MCP server.

## Install

In a Claude Code session, run:

```
/plugin marketplace add propelloapp/plugins
/plugin install propello@propello
```

Open `/mcp` in Claude Code to sign in to Propello.

In Claude chat or Cowork, open **Customize → Plugins → Add → Add marketplace** and add `propelloapp/plugins` from a repository. Install Propello from that marketplace, then connect Propello under **Connectors** on the plugin's page. After signing in, ask Claude to check which Propello account is connected.

## What the Propello MCP server can do

This plugin connects to the scoped MCP server at `https://app.propello.app/mcp/directory`. After you sign in, Claude can use its tools to:

- **Inspect your account and projects (read-only):** View your signed-in account, list projects, inspect project context, read workspace files, view configured integrations, and check release status (`whoami`, `list_apps`, `get_app`, `get_context`, `read_file`, `list_integrations`, `release_status`).
- **Create and edit projects:** Create new Astro sites or TanStack Start web apps (`create_app`) and create or edit text files in your project's remote Propello workspace (`edit_file`). Restore a recent replacement with `undo_file_edit`.
- **Manage and change preview access:** Open private preview URLs (`get_preview_url`), restart the dev server (`restart_preview`), and invalidate older preview links (`rotate_preview_token`).
- **Commit and push code:** Stage, commit, and push workspace changes to `main` in your project's remote Git repository (`git_commit`, `git_push`).
- **Publish live releases:** Start a release that builds and **publishes** your site or web app live to the public web (`release`). When a release requires owner approval, Propello pauses and returns a confirmation link for you to review and approve in the browser.

## Data & scope

Tool inputs and file edits are sent to `https://app.propello.app/mcp/directory` under your authenticated Propello account. This scoped server does not delete apps or environment variables, run shell commands, send external messages or reports, or initiate payments.

[Documentation](https://propello.app/docs) · [Support](https://propello.app/about#contact) · [Privacy policy](https://propello.app/privacy) · [Terms of service](https://propello.app/terms)
