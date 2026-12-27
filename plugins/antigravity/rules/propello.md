---
trigger: model_decision
description: Work on a Propello site or web app through the Propello MCP server.
---

# Propello

Propello hosts sites and web apps. The code is in a remote sandbox; your own file and shell tools don't reach it. Find the app with `list_apps`; if it's unclear which one, ask the user by name, never for an app ID. Call `get_context` first. Skills are at `skill://<name>/SKILL.md`, or call `get_skill`. `propello` covers the workflow. Before the work they cover, read `propello-integrations` (adding a database, storage, API key, or service), `propello-release` (releases, schema migrations, rollback), `propello-security` (sign-in, and code that handles user data), or `propello-migrate` (moving an existing site or app to Propello). When a tool returns an owner link, give it to the user and don't work around it.
