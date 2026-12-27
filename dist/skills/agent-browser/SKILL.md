---
name: agent-browser
description: "Browser automation CLI in the Propello sandbox. Use to click, type, and test flows on an app's preview when a screenshot isn't enough."
---

> **On Propello:** Remote sandbox—use `read_file`/`edit_file`, `exec`, and `screenshot` (see `propello`). Don't install upstream tools unless noted below.
>
> - `agent-browser` and its browser are installed in the sandbox: run it with `exec`; don't run
>   `agent-browser install`. Point it at the preview (`http://127.0.0.1:$PORT/...`) or any external URL.
> - For a quick look at the app's preview, the `screenshot` tool is simpler: it returns the image directly.
> - To view a screenshot taken with `agent-browser`, save it as `~/.propello/shots/<appId>-view_<name>.png` (using the
>   real app id) and open that same path with `read_file`. Keep images ≤ 3,000 px on a side (for long pages, scroll
>   instead of `--full`). Files expire after a day; keep screenshots out of the repo and run `agent-browser close` when
>   done.

# agent-browser

Fast browser automation CLI for AI agents. Chrome/Chromium via CDP with accessibility-tree snapshots and compact `@eN` element refs.

Install: `npm i -g agent-browser && agent-browser install`

## Start here

This file is a discovery stub, not the usage guide. Before running any `agent-browser` command, load the actual workflow content from the CLI:

```bash
agent-browser skills get core             # start here: the loop, waits, common tasks, troubleshooting
```

The core guide ends with a table of references to load for detailed commands and flags. Use `agent-browser skills get core --full` only when you need every reference at once; it is several times larger.

The CLI serves skill content that matches the installed version. This stub cannot change between releases, which is why it only points at `skills get core`.

## Specialized skills

Load a specialized skill when the task falls outside browser web pages:

```bash
agent-browser skills get electron          # Electron desktop apps (VS Code, Slack, Discord, Figma, ...)
agent-browser skills get slack             # Slack workspace automation
agent-browser skills get dogfood           # Exploratory testing / QA / bug hunts
agent-browser skills get derive-client     # Record a HAR, derive a standalone API client for a site
agent-browser skills get webmcp-gen        # Build and validate WebMCP tools for a page
agent-browser skills get modern-web-guidance  # Apply Modern Web Guidance, then verify the page
agent-browser skills get vercel-sandbox    # agent-browser inside Vercel Sandbox microVMs
agent-browser skills get vercel  # Protected Vercel deployments and flag overrides
agent-browser skills get agentcore         # AWS Bedrock AgentCore cloud browsers
```

Run `agent-browser skills list` to see everything available on the installed version.

## Why agent-browser

- Fast native Rust CLI, not a Node.js wrapper
- Works with any AI agent (Cursor, Claude Code, Codex, Continue, Windsurf, etc.)
- Chrome/Chromium via CDP with no Playwright or Puppeteer dependency
- Accessibility-tree snapshots with element refs for reliable interaction
- Sessions, authentication vault, state persistence, video recording
- Specialized skills for Electron apps, Slack, exploratory testing, cloud providers
