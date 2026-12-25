# Connect Claude

Add Propello once and it works in Claude on the web, the Claude desktop app, the mobile apps, and Claude Code sessions in the cloud, because Claude saves connectors to your account.

## Claude on the web or desktop (easiest)

Propello is listed in Claude's directory, so you don't need a terminal, a config file, or the server address.

The quickest way is to open [Propello in Claude](https://claude.ai/plugins/id/plugin_01RstJH9pK1DoDKeRb2rANxQ), add it, then select **Connect** and approve access. To find it yourself:

1. In claude.ai or the Claude desktop app, select **Plugins** in the sidebar.

   ![The Plugins page in Claude](/docs/images/claude-1-plugins.png)

2. Search for **Propello** and select the **Propello** connector by Pragati Labs LLC.

   ![Searching for Propello on the Plugins page](/docs/images/claude-2-search.png)

3. Select **Connect**, then approve access in the browser window that opens.

   ![The Propello connector page with the Connect button](/docs/images/claude-3-connect.png)

This adds the Propello connector and its guides to your account. To use it in a chat, select **+** in the message box, open **Connectors**, and check that **Propello** is turned on.

On a Team or Enterprise plan, your Owner decides whether directory plugins are available. If you can't find Propello, ask them to allow it or to add the connector by address (below).

### Add it by address instead

Use this if Propello doesn't show up in your directory search, for example on the Free plan.

1. Open **Plugins** in the sidebar, then select **Add** (top right) → **Add custom connector**.

   ![The Add menu with Add custom connector](/docs/images/claude-4-custom-connector.png)
2. Name it **Propello**, paste this address, and select **Add**. If Claude asks how to sign in, keep the settings it picked.

   ```text
   https://app.propello.app/mcp
   ```

3. Select **Connect** next to Propello, then approve access in your browser.

On the Free plan you can add one custom connector. On a Team or Enterprise plan, an Owner adds it once in [Organization settings → Connectors](https://claude.ai/admin-settings/connectors), then each person selects **Connect** and signs in with their own Propello account. [Anthropic's custom connector guide](https://claude.com/docs/connectors/custom/add-unlisted)

## Claude Code in a terminal or editor

Install the plugin with one command:

```sh
claude plugin marketplace add propelloapp/plugins && claude plugin install propello@propello
```

Then start `claude`, run `/mcp`, choose **propello**, and sign in.

If you only want the connector, run:

```sh
claude mcp add --transport http --scope user propello https://app.propello.app/mcp
```

On a paid Claude plan, you can add the connector to your claude.ai account from the terminal instead. It then also appears on the web, in the desktop app, and on your phone:

```sh
claude mcp add --web propello https://app.propello.app/mcp
```

Claude Code extensions for VS Code and JetBrains use the same setup.

## Claude Code on the web

Cloud sessions use the connectors on your claude.ai account, not your terminal setup. Add Propello on the web first (see above), then start a new cloud session and check that Propello is turned on. [Claude Code MCP docs](https://code.claude.com/docs/en/mcp)

## Check your connection

Start a new conversation and ask:

```text
Check which Propello account I'm connected to.
```

If Claude says it can't see Propello, check that Propello shows as connected under **Plugins** in the sidebar and is turned on in the chat's **+ → Connectors** menu, then start a new chat. Next: [Build your first website or app](/docs/build/first-project).
