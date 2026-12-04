# Propello for the Claude directory

Create and edit Propello sites and web apps, manage and rotate preview access links, push Git commits, and publish releases live through the Propello MCP server.

## Install

```
/plugin install propello --marketplace propelloapp/plugins
```

After installing the plugin, sign in to your Propello account with OAuth when Claude prompts you. Ask Claude to list your projects, create an Astro site or TanStack Start web app, edit project files, open a preview, or publish a release.

## What the Propello MCP server can do

This plugin connects to the scoped MCP server at `https://app.propello.app/mcp/directory`. After you sign in, Claude can use its tools to:

- **Inspect your account and projects (read-only):** View your signed-in account, list projects, inspect project context, read workspace files, view configured integrations, and check release status (`whoami`, `list_apps`, `get_app`, `get_context`, `read_file`, `list_integrations`, `release_status`).
- **Create and edit projects:** Create new Astro sites or TanStack Start web apps (`create_app`) and create, edit, or overwrite text files in your project's remote Propello workspace (`edit_file`).
- **Manage and change preview access:** Start or restart the preview dev server, return a private preview URL with an access token, and **rotate or invalidate** preview access tokens (`get_preview_url`), revoking access for older preview links.
- **Commit and push code:** Stage, commit, and push workspace changes to `main` in your project's remote Git repository (`git_commit`, `git_push`).
- **Publish live releases:** Start a release that builds and **publishes** your site or web app live to the public web (`release`). When a release requires owner approval, Propello pauses and returns a confirmation link for you to review and approve in the browser.

## Data & scope

Tool inputs and file edits are sent to `https://app.propello.app/mcp/directory` under your authenticated Propello account. This scoped server does not delete apps or environment variables, run shell commands, send external messages or reports, or initiate payments.

[Documentation](https://propello.app/docs) · [Support](https://propello.app/about#contact) · [Privacy policy](https://propello.app/privacy) · [Terms of service](https://propello.app/terms)
