# Connect Antigravity

Install the Propello plugin once. It adds the connector and Propello's guides to the Antigravity app, the IDE, and the CLI.

## 1. Install the plugin

Propello isn't in the Antigravity Marketplace yet, so install it with this command in a terminal:

```sh
agy plugin install https://github.com/propelloapp/plugins/plugins/antigravity
```

Plugins you install with `agy` also show up in the Antigravity app.

## 2. Sign in

1. In the Antigravity app, select **Customizations** in the sidebar, then the **Installed** tab.

   ![Propello in Antigravity's installed plugins](/docs/images/antigravity-1-installed.png)

2. Open **Propello**. It shows **Sign in required**.

   ![The Propello plugin page showing Sign in required](/docs/images/antigravity-2-sign-in-required.png)

3. Open the **Accounts** tab and select **Sign in**, then approve access in your browser. If Antigravity asks for an authorization code, paste it in and select **Submit**.

   ![The Accounts tab with the Sign in button](/docs/images/antigravity-3-accounts.png)

In the CLI, run `/plugin` (or `/mcp`), choose Propello, and select **Authenticate**.

## Connector only

To add only the connector from a terminal:

```sh
agy mcp add propello https://app.propello.app/mcp
```

Then run `/mcp` in Antigravity CLI, choose **propello**, and select **Authenticate**.

Or add Propello manually under `mcpServers` in your MCP config file:

- **App:** **Customizations → Installed → MCP Servers**, then **Copy Config File Path**
- **IDE:** the agent panel's **… → MCP Servers → Manage MCP Servers → View raw config**
- **CLI:** `~/.gemini/config/mcp_config.json`

```json
{
  "mcpServers": {
    "propello": {
      "serverUrl": "https://app.propello.app/mcp"
    }
  }
}
```

Save the file, then select **Authenticate** next to Propello. [Antigravity MCP docs](https://antigravity.google/docs/mcp)

## Check your connection

Start a new conversation and ask:

```text
Check which Propello account I'm connected to.
```

Next: [Build your first website or app](/docs/build/first-project).
