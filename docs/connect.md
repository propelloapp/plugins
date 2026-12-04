# Connect your assistant

Create a free [Propello account](https://app.propello.app/sign-up), then connect the AI assistant you already use. You only set this up once.

> **Not a developer?** Start with [Claude on the web or Desktop](/docs/connect/claude) or the [ChatGPT desktop app](/docs/connect/codex). Both connect in a few clicks with no terminal or config files.

## Choose your assistant

- [Claude](/docs/connect/claude) — claude.ai, Claude Desktop, and Claude Code
- [Codex](/docs/connect/codex) — ChatGPT desktop app, terminal CLI, and IDE extension
- [Antigravity](/docs/connect/antigravity) — Antigravity app, IDE, and CLI
- [Cursor](/docs/connect/cursor) — Cursor editor agent

## Other assistants (remote MCP)

Any AI assistant that supports a custom remote MCP server over **Streamable HTTP** with **OAuth sign-in** can connect to Propello:

1. Add a custom server named **Propello** using the URL below.
2. Open your assistant’s sign-in prompt and approve access in your browser.
3. Enable Propello in a new conversation.

```text
https://app.propello.app/mcp
```

On a work or team AI account, an administrator may need to allow custom connectors first.

## Check your connection

Start a new conversation with your assistant and ask:

```text
Check which Propello account I'm connected to.
```

Once it confirms your account, continue to [Build your first website or app](/docs/build/first-project).

## Disconnect an assistant

To revoke access at any time, open **Connected tools** in [Propello Settings](https://app.propello.app/settings#connected-tools) and disconnect the tool.

## Optional plugins

Propello automatically shares its built-in guides with your assistant once connected. If you use Claude Code, Codex, or Antigravity and want the standalone plugin bundle, see [Plugin releases](https://github.com/propelloapp/plugins/releases) and keep only one Propello connection enabled.
