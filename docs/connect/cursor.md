# Connect Cursor

## One-click install

Open this link on the computer where Cursor is installed. Cursor asks you to confirm, then adds Propello:

[Add Propello to Cursor](cursor://anysphere.cursor-deeplink/mcp/install?name=propello&config=eyJ1cmwiOiJodHRwczovL2FwcC5wcm9wZWxsby5hcHAvbWNwIn0=)

Then open **Customize → MCPs**, turn **Propello** on, and approve sign-in in your browser.

## Add it by hand

If the link doesn't open Cursor, add Propello to `~/.cursor/mcp.json` and save:

```json
{
  "mcpServers": {
    "propello": {
      "url": "https://app.propello.app/mcp"
    }
  }
}
```

Then open **Customize → MCPs**, turn **Propello** on, and sign in. [Cursor MCP docs](https://cursor.com/docs/mcp/install-links)

## Check your connection

In a new Agent conversation, ask:

```text
Check which Propello account I'm connected to.
```

If Cursor can't find Propello, check its sign-in status under **Customize → MCPs** and start a new chat. Next: [Build your first website or app](/docs/build/first-project).
