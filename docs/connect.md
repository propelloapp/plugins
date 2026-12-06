# Connect your assistant

Create a free [Propello account](https://app.propello.app/sign-up), then connect the AI assistant you already use. You only do this once.

There are two ways to connect, and both give your assistant the same Propello tools:

- **Connector (MCP server)**: one web address that you paste into your assistant. This is the fastest way, and works in any assistant that supports remote MCP.
- **Plugin**: the connector plus Propello's built-in guides, installed from Claude's directory or our [plugins repository](https://github.com/propelloapp/plugins). It's useful in desktop apps and terminals, though you don't need it.

The Propello connector address is:

```text
https://app.propello.app/mcp
```

## Pick your assistant

| You use | Fastest way to connect | Guide |
|---|---|---|
| **Claude** on the web, desktop, or phone | **Plugins** in the sidebar → search **Propello** → **Connect** | [Claude](/docs/connect/claude) |
| **ChatGPT** on the web | **Plugins → Add → Add custom MCP server**, then paste the address | [ChatGPT and Codex](/docs/connect/codex) |
| **Codex** (desktop app) | **Settings → Plugins → Add → Add a marketplace**, then enter `propelloapp/plugins` | [ChatGPT and Codex](/docs/connect/codex) |
| **Antigravity** | Run one command (below), then **Customizations → Installed → Propello → Accounts → Sign in** | [Antigravity](/docs/connect/antigravity) |
| **Cursor** | Click the one-click install link | [Cursor](/docs/connect/cursor) |

> **Not a developer?** Use Claude on the web or the Claude desktop app. Propello is in Claude's directory, so you search for it and select **Connect**, with no terminal or config files. It then works in every Claude app you sign in to.

## Connect with one command

If you use an assistant in a terminal, paste the line for your tool. Each line installs the Propello plugin (connector plus guides) for your user account, so it works in every project.

**Claude Code**

```sh
claude plugin marketplace add propelloapp/plugins && claude plugin install propello@propello
```

**Codex CLI** (also shows up in the Codex desktop app)

```sh
codex plugin marketplace add propelloapp/plugins && codex plugin add propello@propello
```

**Antigravity CLI** (also shows up in the Antigravity app)

```sh
agy plugin install https://github.com/propelloapp/plugins/plugins/antigravity
```

To add only the connector, without the guides:

**Claude Code**

```sh
claude mcp add --transport http --scope user propello https://app.propello.app/mcp
```

**Codex CLI**

```sh
codex mcp add propello --url https://app.propello.app/mcp
```

After that, start your assistant and sign in to Propello when it asks. In Claude Code, run `/mcp` and choose **propello**. In Codex, run `codex mcp login propello`.

### Or let your assistant set it up

If you use Claude Code or Codex, you can paste this message instead:

```text
Install the Propello plugin for my user account from the GitHub marketplace propelloapp/plugins (plugin name: propello), then help me sign in to Propello and check which account I'm connected to.
```

## Other assistants (remote MCP)

Any AI assistant that supports a custom remote MCP server over **Streamable HTTP** with **OAuth sign-in** can connect to Propello:

1. Add a custom MCP server named **Propello** using `https://app.propello.app/mcp`.
2. Open your assistant's sign-in prompt and approve access in your browser.
3. Enable **Propello** in a new conversation.

## Check your connection

Start a new conversation and ask:

```text
Check which Propello account I'm connected to.
```

When it shows your account, go on to [Build your first website or app](/docs/build/first-project).

## Troubleshooting

- **Your assistant can't see Propello.** Check that the connector is turned on for the conversation and shows as signed in, then start a new chat.
- **You connected twice.** Keep one connection, either the plugin or the connector. Two connections to the same account show every tool twice.
- **You're on a work account.** An administrator may need to allow custom connectors or plugins first.

## Disconnect an assistant

To remove access at any time, open **Connected tools** in [Propello Settings](https://app.propello.app/settings#connected-tools) and disconnect the tool.
