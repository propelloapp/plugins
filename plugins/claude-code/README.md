# Propello for Claude Code

Connect Claude Code to [Propello](https://propello.app) to build, preview, check, publish, and roll back Astro sites and TanStack Start web apps through the hosted MCP server at `https://app.propello.app/mcp`.

## Install

```
/plugin install propello --marketplace propelloapp/plugins
```

Open `/mcp` and sign in to the Propello server when prompted.

## What the Propello MCP server can do

After you sign in with OAuth, Claude can call the following tools on `https://app.propello.app/mcp` on your behalf:

- **Inspect your account and projects (read-only):** View your account, plan usage, apps, project context, bundled skills, workspace files, screenshots, integrations, release history, and environment variable names (`whoami`, `list_apps`, `get_app`, `get_context`, `get_skill`, `read_file`, `screenshot`, `list_integrations`, `release_status`, `list_env_vars`). Environment variable values are never returned to Claude.
- **Create, edit, and delete files in a cloud sandbox:** Create new Astro sites or TanStack Start web apps (`create_app`), edit or overwrite workspace files (`edit_file`), update `propello.json` configuration (`configure_app`), and run shell commands or Node.js scripts inside the app's remote sandbox (`exec`, `repl_eval`), which can modify or delete workspace files or make outbound network requests from the sandbox (without production credentials).
- **Commit and push code:** Stage, commit, and push workspace changes to `main` in the app's remote Git repository (`git_commit`, `git_push`).
- **Publish and roll back live deployments:** Build, run configured checks and migrations, and **publish** your site or web app live to the public web (`release`), or **roll back and redeploy** a previous release live (`rollback`). Releases requiring owner approval pause and return a confirmation link for you to approve in the browser.
- **Set, replace, and delete environment variables and secrets:** Set preview environment variables (`set_env_var`), generate and **overwrite** random secrets for preview and/or production (`generate_secret`), and **delete** environment variables or secrets for preview, production, or both (`delete_env_var`). Entering custom production values is owner-only in the Propello dashboard.
- **Start previews and change preview access:** Start or restart the preview dev server, create private preview URLs with an access token, and **rotate or invalidate** preview access tokens (`get_preview_url`), revoking access for older preview links.
- **Send problem reports:** **Send** bug, abuse, or security reports (including description, optional URL, and optional app ID) to Propello (`report_problem`).

## Data & safety

Tool arguments, file edits, and commands are sent to `https://app.propello.app/mcp` under your authenticated Propello account. The MCP server does not initiate payments, delete apps, or remove live integrations—those actions are owner-only in the Propello web dashboard.

## Documentation & Privacy

- Docs: [propello.app/docs](https://propello.app/docs)
- Privacy policy: [propello.app/privacy](https://propello.app/privacy)
- Source: [github.com/propelloapp/plugins](https://github.com/propelloapp/plugins)
