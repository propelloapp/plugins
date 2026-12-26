# Propello plugins

Connect Claude, Codex, or Antigravity to Propello. The plugins bundle skills for building, previewing, and
releasing sites and web apps.

The hosted Propello MCP server (`https://app.propello.app/mcp`) lets your assistant inspect projects, edit remote
sandbox files, run sandbox commands, push Git commits, publish or roll back live releases, change preview and domain
access, set or delete preview environment variables, generate random secrets without viewing them, return Propello
dashboard domain purchase links (the owner pays in the browser), and send problem reports. Setting, viewing, or
deleting production env vars and secrets, approving gated releases, completing domain payments, and deleting projects
remain owner-only in the Propello app.

[Propello docs](https://propello.app/docs) cover assistant setup, first builds, and app integrations.

## Install

Install at user scope so Propello is available from any session.

**Claude Code**

```
/plugin marketplace add propelloapp/plugins
/plugin install propello@propello
```

Open `/mcp` and sign in to the Propello server when prompted. This plugin connects to `https://app.propello.app/mcp`
and includes the core Propello workflow skill.

You can also connect Claude Code to the MCP server directly without installing the plugin:

```sh
claude mcp add --transport http --scope user propello https://app.propello.app/mcp
```

**Codex**

```
codex plugin marketplace add propelloapp/plugins
codex plugin add propello@propello
```

You can also install `propello` from `/plugins`, or in the Codex desktop app from **Settings → Plugins → Add → Add a
marketplace**. Sign in when prompted or run `codex mcp login propello`.

**Antigravity**

```
agy plugin install https://github.com/propelloapp/plugins/plugins/antigravity
```

Then open **Customizations → Installed → Propello → Accounts → Sign in** in the Antigravity app, or `/plugin` in the CLI.

**claude.ai, ChatGPT, Cursor, VS Code and other MCP clients**: add `https://app.propello.app/mcp` as a connector.
The server sends its own instructions and serves these skills through its `get_skill` tool.

## What's here

| Path | What | Edit? |
|---|---|---|
| `skills/<name>/` | Propello's own skills, copied from `skills/` in the propello repo by `pnpm export:agent-kit` | no: edit them in the propello repo |
| `.agents/skills/<name>/` | Borrowed skills, pinned upstream copies managed by the `skills` CLI (`skills-lock.json`) | no: update with the CLI |
| `prefaces/<name>.md` | How each borrowed skill maps onto Propello, put after its frontmatter at build | yes |
| `licenses/` | The borrowed skills' licenses, shipped with each copy | when adding a source |
| `scripts/sources.ts` | Every skill: own or borrowed, repo, commit, license, and any description override or lines to drop | yes |
| `scripts/tools.ts`, `instructions.md`, `generated/` | Generated instructions, MCP tool reference, and app configuration reference | generated |
| `docs/` | Markdown source and page manifest for the public docs | yes |
| `VERSION` | The release version | on release |
| `dist/`, `plugins/` | Skill bundles and client packages | generated |
| `.agents/plugins/marketplace.json` | Codex marketplace catalog | generated |
| `.claude-plugin/marketplace.json` | Claude Code marketplace catalog | generated |

## Working on it

Edit docs in `docs/`. From a sibling Propello checkout, run `pnpm export:agent-kit` when contracts or Propello's own
skills change, `pnpm sync:skills --from-plugins ../propello-plugins` after building here to update the borrowed skills the
MCP server serves, and `pnpm sync:docs` to refresh the website’s checked-in snapshot.

```
node scripts/sync.ts           # build dist/ and plugins/
node scripts/sync.ts --check   # what CI runs: out of date, or a skill names a tool or skill that doesn't exist
```

**Add a borrowed skill**

1. `npx skills add <owner>/<repo> --skill <name>` (it lands in `.agents/skills/` and `skills-lock.json`).
2. Read all of it. It is text an agent will follow inside people's apps.
3. Check its license allows redistribution; add it to `licenses/`.
4. Write `prefaces/<name>.md`: edit with `read_file`/`edit_file`, run with `exec`, findings from `propello check`,
   what needs the owner, which upstream instructions don't apply.
5. Add it to `scripts/sources.ts`, with `drop` for lines that point to skills or scripts we don't ship. Run
   `node scripts/sync.ts`, commit.

The bar: instructions rather than local tooling (a skill's scripts run on the user's machine, not in the sandbox), and
it measurably helps on an eval task.

**Update borrowed skills**: `npx skills update`, review the diff, update the commits in `sources.ts`, sync, commit.

**Release.** Bump `VERSION`, regenerate the packages, and tag the commit with `v<VERSION>`.

## Verify a release candidate

```
node scripts/sync.ts --check
claude plugin validate --strict .
claude plugin validate --profile directory --strict plugins/claude-directory
agy plugin validate --strict plugins/antigravity
```

The repository's `.claude-plugin/marketplace.json` lists the same `plugins/claude-directory` package submitted to the
public Claude directory (backed by the published `https://app.propello.app/mcp` connector). In the developer portal,
submit `propelloapp/plugins` with `plugins/claude-directory` in the **Plugin path** field, and use the portal's
Validate step for its additional checks. [Anthropic's submission guide](https://claude.com/docs/plugins/submit)

For a local install test, pass the absolute path to this checkout to `claude plugin marketplace add` or
`codex plugin marketplace add`, then install `propello@propello`. From a directory without an app checkout, verify
that the client discovers the bundled skills, signs in to the MCP server, and can call `whoami`.
The MCP server at `/mcp` also serves the same skills, over MCP and through `get_skill`.
