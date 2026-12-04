# Connect Antigravity

Add Propello to Antigravity’s MCP configuration file for the surface you use.

## 1. Open your configuration file

- **Antigravity app:** Open **Customizations → Installed → MCP Servers**, select **Copy Config File Path**, and open the file.
- **Antigravity IDE:** Open the agent panel’s **… → MCP Servers → Manage MCP Servers → View raw config**.
- **Antigravity CLI:** Open `~/.gemini/config/mcp_config.json` (run `/mcp` inside the CLI afterward to reload).

## 2. Add Propello and sign in

Add the `propello` entry inside `mcpServers` and save:

```json
{
  "mcpServers": {
    "propello": {
      "serverUrl": "https://app.propello.app/mcp"
    }
  }
}
```

Return to **MCP Servers** in the app, select **Authenticate** next to Propello, and approve access in your browser (paste the authorization code in Antigravity if prompted). In IDE or CLI sessions, use the MCP panel to sign in or reload. [Antigravity MCP docs](https://antigravity.google/docs/mcp)

## Verify and start building

Start a new conversation and ask:

```text
Check which Propello account I'm connected to.
```

Next: [Build your first website or app](/docs/build/first-project).
