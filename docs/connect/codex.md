# Connect Codex

The ChatGPT desktop app, Codex CLI, and IDE extension share configuration on the same machine—set up Propello once.

## ChatGPT desktop app (easiest)

1. Open **Settings → MCP servers** and select **Add server**.
2. Name it **propello**, choose **Streamable HTTP**, and paste the URL below. Save and select **Restart**.
3. Select **Authenticate** next to Propello and approve access in your browser.

```text
https://app.propello.app/mcp
```

## Codex CLI

```sh
codex mcp add propello --url https://app.propello.app/mcp
```

Finish sign-in in your browser when prompted. To sign in again later, run `codex mcp login propello`.

## Codex IDE extension

Open the extension’s gear menu and select **MCP servers**. Add the same Streamable HTTP server if it isn’t listed, save, select **Restart extension**, and authenticate.

> **Using ChatGPT on the web?** Remote MCP availability on ChatGPT web depends on your workspace settings. Use one of the Codex paths above unless tool access is already enabled in your web workspace. [OpenAI MCP setup guide](https://learn.chatgpt.com/docs/extend/mcp)

## Verify and start building

Start a new conversation (you can run `/mcp` to check server status) and ask:

```text
Check which Propello account I'm connected to.
```

Next: [Build your first website or app](/docs/build/first-project).
