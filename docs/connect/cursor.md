# Connect Cursor

1. Open **Customize → MCPs** and add a custom server, or open `~/.cursor/mcp.json`.
2. Add the `propello` entry inside `mcpServers` and save:

```json
{
  "mcpServers": {
    "propello": {
      "url": "https://app.propello.app/mcp"
    }
  }
}
```

3. Return to **MCPs**, turn **Propello** on, and approve sign-in in your browser.

## Verify and start building

In a new Agent conversation, ask:

```text
Check which Propello account I'm connected to.
```

If Cursor can’t find Propello, check its sign-in status under **MCPs** and start a new chat. Next: [Build your first website or app](/docs/build/first-project).
