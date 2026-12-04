# Propello plugins

Connect Claude, Codex, or Antigravity to Propello. The plugins bundle skills for building, previewing, and
releasing Astro sites and TanStack Start web apps.

[Propello docs](https://propello.app/docs) cover assistant setup, first builds, and app integrations.

## Install

Install at user scope so Propello is available from any session.

**Claude Code**

```
/plugin marketplace add propelloapp/plugins
/plugin install propello@propello
```

Open `/mcp` and sign in to the Propello server when prompted. This plugin includes the Propello project skill and
uses the scoped MCP endpoint at `https://app.propello.app/mcp/directory`.

For shell commands, environment management, rollback, and the complete skill library, connect Claude Code to the
full MCP server directly. Open `/mcp` after adding the server to sign in. The server provides skills through `get_skill`.

```sh
claude mcp add --transport http --scope user propello https://app.propello.app/mcp
```

**Codex**

```
codex plugin marketplace add propelloapp/plugins
codex plugin add propello@propello
```

You can also install `propello` from `/plugins`. Sign in when prompted or run `codex mcp login propello`.

**Antigravity**

Copy the skill directories from `plugins/antigravity/skills/` into `~/.gemini/config/skills/` and add
`https://app.propello.app/mcp` as a remote MCP server. This skill directory is shared by Antigravity App and CLI.

To try the native plugin preview, install it from a checkout of this repository and open `/plugin` to sign in to Propello.

```
agy plugin install ./plugins/antigravity
```

**claude.ai, ChatGPT, Cursor, VS Code and other MCP clients**: add `https://app.propello.app/mcp` as a connector.
The server sends its own instructions and serves these skills through its `get_skill` tool.

## What's here

| Path | What | Edit? |
|---|---|---|
| `skills/<name>/` | Propello's own skills (listed in `scripts/sources.ts`) | yes |
| `.agents/skills/<name>/` | Borrowed skills, pinned upstream copies managed by the `skills` CLI (`skills-lock.json`) | no: update with the CLI |
| `prefaces/<name>.md` | How each borrowed skill maps onto Propello, put after its frontmatter at build | yes |
| `licenses/` | The borrowed skills' licenses, shipped with each copy | when adding a source |
| `scripts/sources.ts` | Every skill: own or borrowed, repo, commit, license, which apps it applies to | yes |
| `scripts/tools.ts`, `instructions.md`, `generated/` | Generated instructions, MCP tool reference, and app configuration reference | generated |
| `docs/` | Markdown source and page manifest for the public docs | yes |
| `VERSION` | The release version, also `skills-version` in `skills/propello` | on release |
| `dist/`, `plugins/` | Skill bundles and client packages | generated |
| `.agents/plugins/marketplace.json` | Codex marketplace catalog | generated |
| `.claude-plugin/marketplace.json` | Claude Code marketplace catalog | generated |

## Working on it

Edit docs in `docs/`. From a sibling Propello checkout, run `pnpm export:agent-kit` when contracts change and
`pnpm sync:docs` to refresh the website’s checked-in snapshot.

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
5. Add it to `scripts/sources.ts`, run `node scripts/sync.ts`, commit.

The bar: instructions rather than local tooling (a skill's scripts run on the user's machine, not in the sandbox), and
it measurably helps on an eval task.

**Update borrowed skills**: `npx skills update`, review the diff, update the commits in `sources.ts`, sync, commit.

**Release.** Bump `VERSION` and `skills-version` in `skills/propello/SKILL.md`, regenerate the packages, and tag the commit with `v<VERSION>`.

## Verify a release candidate

```
node scripts/sync.ts --check
claude plugin validate --strict .
claude plugin validate --profile directory --strict plugins/claude-directory
agy plugin validate --strict plugins/antigravity
```

The repository's `.claude-plugin/marketplace.json` lists the same `plugins/claude-directory` package that you submit
to the public Claude directory. In the developer portal, submit `https://app.propello.app/mcp/directory` as an MCP
connector. Then submit `propelloapp/plugins` as a plugin bundle with `plugins/claude-directory` in the **Plugin path**
field. Use the portal's Validate step for its additional checks. [Anthropic's submission guide](https://claude.com/docs/plugins/submit)

For a local install test, pass the absolute path to this checkout to `claude plugin marketplace add` or
`codex plugin marketplace add`, then install `propello@propello`. From a directory without an app checkout, verify
that the client discovers the bundled skills, signs in to the MCP server, and can call `whoami`.
The full MCP server at `/mcp` offers `get_skill` when the plugin version header is absent or older than the server's bundle.
