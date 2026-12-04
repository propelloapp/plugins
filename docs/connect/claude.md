# Connect Claude

You can connect Propello to Claude on the web, in Claude Desktop, or in Claude Code.

## Claude web and Claude Desktop (easiest)

No terminal or configuration files needed:

1. In claude.ai or Claude Desktop, open **Customize → Connectors → Add → Add custom connector**.
2. Name it **Propello**, paste the URL below, and continue. Keep the OAuth settings Claude detects (choose automatic registration if asked).
3. Select **Connect** next to Propello and approve access in your browser.
4. In a new conversation, confirm **Propello** is turned on in the **Connectors** menu.

```text
https://app.propello.app/mcp
```

On a Team or Enterprise Claude workspace, an admin adds the connector in organization settings first, then each person connects their own Propello account. [Claude custom connector guide](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)

## Claude Code in a terminal or editor

Add Propello once for your user account, then open Claude Code, run `/mcp`, select **propello**, and sign in:

```sh
claude mcp add --transport http --scope user propello https://app.propello.app/mcp
```

Local Claude Code editor extensions reuse the same connection automatically.

## Claude Code in the cloud

Connect Propello in Claude web first, then open a new cloud session and check that the Propello connector is enabled. Cloud sessions inherit connectors from Claude web rather than your local terminal setup. [Claude Code MCP docs](https://code.claude.com/docs/en/mcp)

## Verify and start building

Start a new conversation and ask:

```text
Check which Propello account I'm connected to.
```

If Claude says it can’t see Propello, verify the connector is enabled and signed in, then start a fresh chat. Next: [Build your first website or app](/docs/build/first-project).
