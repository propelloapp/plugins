# Propello for Claude

Build, preview, and publish sites and web apps on Propello.

## Install

In Claude on the web or desktop, open **Plugins**, search for **Propello**, and connect your Propello account.

In Claude Code, run:

```
/plugin marketplace add propelloapp/plugins
/plugin install propello@propello
```

Then open `/mcp` to connect Propello.

## What the Propello MCP server can do

This plugin connects to the hosted Propello MCP server at `https://app.propello.app/mcp`. After you sign in with OAuth, Claude can use its tools to read your projects and perform actions that edit code, run sandbox commands, push commits, publish or roll back live releases, change access, delete preview environment variables, return domain purchase links, and send problem reports:

- **Inspect your account and projects (read-only):** View your signed-in account and limits (`whoami`), list or inspect projects (`list_apps`), inspect project context (`get_context`), read workspace files (`read_file`), read built-in Propello guides (`get_skill`), list integrations (`list_integrations`), list environment variable names without values (`list_env_vars`), check release status (`release_status`), list custom domains (`list_domains`), and search domain availability and yearly pricing (`search_domains`).
- **Create, edit, and run commands in a remote sandbox:** Create new sites or web apps (`create_app`), create or edit text files (`edit_file`), restore a recent edit (`undo_file_edit`), replace sections of `propello.json` (`configure_app`), and run shell commands (`exec`) or stateful Node.js scripts (`repl_eval`) inside the app's isolated cloud sandbox, which can modify or delete workspace files (no production credentials are present in the sandbox).
- **Preview and change preview access:** Open private preview URLs (`get_preview_url`), capture preview screenshots (`screenshot`), restart the preview dev server—optionally with a custom dev command (`restart_preview`), and change preview access by revoking older preview links and cookies and issuing a new access token (`rotate_preview_token`).
- **Manage preview env vars and generate secrets:** Set or overwrite preview environment variables (`set_env_var`), delete preview environment variables (`delete_env_var`), and generate random secrets for preview, production, or both without ever viewing or returning the values (`generate_secret`; replaces any existing value for that target and syncs immediately). MCP cannot set, view, or delete production secrets or env vars—the owner must go to the Propello app to set, view, or delete them (targeting production with `set_env_var` or `delete_env_var` returns the Env page link).
- **Commit and push code:** Stage, commit, and push workspace changes to `main` in your project's remote Git repository (`git_commit`, `git_push`).
- **Publish and roll back live releases:** Start a release that builds, checks, provisions configured app resources, runs non-breaking database migrations, and **publishes** your site or web app live to the public web (`release`), or **roll back** by redeploying a previous release (`rollback`). Releases requiring owner approval pause and return a confirmation link for you to review and approve in the browser.
- **Manage custom domains, live routing, and purchase links:** Link a domain you already own (`link_domain`), verify DNS or ownership TXT records—which can activate routing or trigger a live re-release when ready (`verify_domain`), change live production access and routing by connecting or disconnecting a custom domain on a paid app (`connect_domain`), and check domain availability and pricing to return a pre-filled Propello dashboard link (`/domains?buy=…`) where the owner reviews registrant details and pays in the browser (`get_domain_purchase_link`). The server never charges a payment method or collects personal address, phone, or payment details in chat.
- **Send problem reports:** Send bug, abuse, or security reports to Propello, which notifies the Propello team by email (`report_problem`).

## Data & scope

Tool arguments, file edits, and sandbox commands are sent to `https://app.propello.app/mcp` under your authenticated Propello account. Setting, viewing, or deleting production environment variables and secrets, approving gated releases, completing domain registration payments and renewals, removing custom domains or unbound platform resources, restoring a database, and deleting an entire project remain owner-only actions in the Propello app.

[Documentation](https://propello.app/docs) · [Support](https://propello.app/about#contact) · [Privacy policy](https://propello.app/privacy) · [Terms of service](https://propello.app/terms)
