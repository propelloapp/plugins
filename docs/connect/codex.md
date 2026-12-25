# Connect ChatGPT and Codex

OpenAI calls connections **plugins**. You can connect Propello in ChatGPT on the web, in the Codex desktop app, or in the Codex CLI.

## ChatGPT on the web

Propello is published in ChatGPT's plugin directory.

1. Open [Propello in ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6b11ef6cddb48191828c0a55dc24fced).
2. Add **Propello**, then connect it and approve access in your browser.

To use it, start a new chat, type `@`, and choose **Propello**.

### Add it by address instead

Use this if you can't add Propello from the directory.

1. Open [ChatGPT Plugins](https://chatgpt.com/plugins).
2. Select **Add** (top right), then **Add custom MCP server**. If you only see **Create plugin** and **Upload plugin archive**, wait for the page to finish loading and open the menu again.

   ![The Add menu on ChatGPT Plugins](/docs/images/chatgpt-1-add-menu.png)

3. Under **Name**, enter **Propello**. Under **Connection**, keep **Server URL** and paste this address. Leave **Authentication** set to **OAuth**.

   ```text
   https://app.propello.app/mcp
   ```

   ![The Add custom MCP server form filled in for Propello](/docs/images/chatgpt-2-form.png)

4. Tick **I understand and want to continue**, then select **Create as a plugin**. Sign in to Propello and approve access.

   ![The risk checkbox and the Create as a plugin button](/docs/images/chatgpt-3-create.png)

> **Which plan you need:** OpenAI limits custom MCP servers by plan. On some plans they can only read, so Propello can't edit files or launch sites from ChatGPT on the web. If your assistant can list your projects but can't make changes, use the Codex desktop app or CLI below. [OpenAI's guide](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)

## Codex desktop app (easiest on a computer)

Installing the Propello plugin in the Codex desktop app adds the connector and Propello's guides.

1. Open **Settings** (⌘, on Mac), go to **Plugins**, and select **Add → Add a marketplace**.

   ![The Add menu in the Codex app's Plugins settings](/docs/images/codex-1-add-menu.png)

2. Enter `propelloapp/plugins` as the **Source** and select **Add marketplace**.

   ![The Add plugin marketplace dialog](/docs/images/codex-2-marketplace.png)

3. In the sidebar, select **Plugins**, search for **Propello**, and install it.

   ![Propello in the Codex plugin search results](/docs/images/codex-3-search.png)

4. On the Propello page, connect the **Propello** MCP server and approve access in your browser. It shows **Connected** when you're done.

   ![The Propello plugin page with the MCP server connected](/docs/images/codex-4-connected.png)

### Connector only

To add only the connector, open **Settings → Plugins**, select **Add → Add MCP server**, and enter:

- **Name:** `propello`
- **Type:** **Streamable HTTP**
- **URL:** `https://app.propello.app/mcp`

Select **Save**, then sign in when asked.

![The custom MCP server form filled in for Propello](/docs/images/codex-mcp-form.png)

## Codex CLI

Install the plugin with one command:

```sh
codex plugin marketplace add propelloapp/plugins && codex plugin add propello@propello
```

You can also run `/plugins` inside `codex` and install Propello from there. If you only want the connector, run:

```sh
codex mcp add propello --url https://app.propello.app/mcp
codex mcp login propello
```

The Codex CLI, the Codex desktop app, and the IDE extension share one setup on your computer, so whatever you add in one shows up in the others.

## Codex on the web

Codex cloud tasks use the plugins on your ChatGPT account. Add Propello on [ChatGPT on the web](#chatgpt-on-the-web) first, then start a new Codex task.

## Check your connection

Start a new conversation and ask:

```text
Check which Propello account I'm connected to.
```

In the CLI, you can also run `/mcp` to see whether Propello is signed in. Next: [Build your first website or app](/docs/build/first-project).
