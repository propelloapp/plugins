# Propello MCP tools

Each tool returns structured data and a text equivalent. See [MCP errors](/docs/reference/errors) for failures.

| Tool | Scope | Annotations | Summary |
|---|---|---|---|
| `whoami` | `apps:read` | read-only, idempotent | Show the signed-in Propello account, MCP client, OAuth scopes, and the docs URL. |
| `get_context` | `apps:write` | read-only, idempotent | Return everything to know before working on an app: its AGENTS.md, propello.json, git state, missing preview or production env vars, the latest release and top report findings, private preview URL (dev-only, not for sharing), relevant skills, and next step. Read fresh from the working copy on each call. |
| `get_skill` | `apps:read` | read-only, idempotent | Fallback for clients that don't load MCP skills (`skill://<name>/SKILL.md`) natively. List Propello how-to skills (call with no arguments) or read a skill's SKILL.md or one of its reference files (pass `name` and optional `file`). |
| `list_apps` | `apps:read` | read-only, idempotent | List the apps the signed-in user made or that are shared with them (omit `appId`), or inspect one app by `appId` including its status, private preview URL (development and testing use only, not for sharing), public address, custom domain, and plan. |
| `create_app` | `apps:write` | writes | Create an app as a copy of the starter template. Returns immediately while its sandbox and preview start: poll `list_apps` with `appId` until status is "running", then call `get_context`. |
| `read_file` | `apps:write` | read-only, idempotent | Read numbered lines from a UTF-8 text file, or list entries in a directory (omit `path` or pass `"."` for the repo root) inside the app's sandbox working copy. For exact edits, strip the line numbers and use `lineEnding` (or `lineEndings` when `"mixed"`). Use `offset` and `limit` for large files or directories. |
| `edit_file` | `apps:write` | writes | Edit a file in the app's sandbox working copy by exact string replacement. Returns a short diff and, for replacements, a checkpoint for `undo_file_edit`. Fails if `oldString` is missing or ambiguous (unless `replaceAll` is true). Pass empty `oldString` to create a new file. |
| `undo_file_edit` | `apps:write` | writes, destructive, idempotent | Restore the sandbox file contents saved by a recent `edit_file` replacement. Refuses if the file has since changed. This does not change commits or releases. |
| `exec` | `apps:write` | writes, destructive, open-world | Run a shell command in the app's sandbox working copy (cwd: repo root, no production credentials). Use for pnpm, git, search, and `propello` CLI commands. Prefer `read_file`/`edit_file` for reading and editing code, and `repl_eval` for stateful scripts and data work. |
| `repl_eval` | `apps:write` | writes, destructive, open-world | Run JavaScript (Node) in a persistent per-app sandbox session, like a notebook: state stays between calls. Returns stdout, stderr, last expression value, and errors. Pass `stop: true` to end the session. Use `exec` for shell, git, and pnpm commands. |
| `git_commit` | `apps:write` | writes | Stage all changes in the app's working copy, commit them, and push to main. Fails if the working tree is clean. If the push fails, the local commit stays and can be retried with `git_push`. |
| `git_push` | `apps:write` | writes, idempotent | Push the app's local HEAD commit to main in its remote repository. Only fast-forward pushes are allowed. |
| `configure_app` | `apps:write` | writes, destructive, idempotent | Validate and update sections of the working copy's propello.json (`env`, `integrations`, `release`). Each supplied section replaces that section, and every entry requires a plain-language reason. Returns missing env vars and the Env page link. Commit and push with the code it configures. |
| `get_preview_url` | `apps:write` | writes, idempotent | Get the app's private preview URL (includes its temporary `?pt=` access token) and status. Starts a stopped development server. Always tell the user preview links are for development and testing use only and not for sharing: the bare URL won't open without the token, and sharing the tokenized link exposes the preview (`rotate_preview_token` revokes it; `release` creates a shareable live URL). Poll while starting; if it crashes, fix the cause and use `restart_preview`. |
| `restart_preview` | `apps:write` | writes, destructive, open-world | Restart the app's preview dev server or relaunch it after a crash. Check progress with `get_preview_url`. |
| `rotate_preview_token` | `apps:write` | writes, destructive | Issue a new private preview URL (for development and testing use only) and invalidate previous preview links and cookies. Use `get_preview_url` to retrieve the existing link. |
| `screenshot` | `apps:write` | writes, idempotent | Capture a PNG screenshot of a preview page (starting the dev server if needed) at the given viewport width, or fetch a stored screenshot from a check report by `shot` name. |
| `list_env_vars` | `apps:read` | read-only, idempotent | List the app's environment variable names and whether preview and production values are set (with timestamps). Values are never returned. |
| `set_env_var` | `apps:write` | writes, destructive, idempotent | Set a preview environment variable and restart the preview dev server. Production values cannot be set via MCP—the user must set them in the Propello app (targeting production or both returns the Env page link). Platform-reserved names and live keys in preview are refused. Use `generate_secret` for random secrets. |
| `generate_secret` | `apps:write` | writes, destructive | Generate and store a random URL-safe base64 secret for preview, production, or both without returning or exposing the value. Replaces any existing value for that target (syncs immediately); only the user can view, set custom values for, or delete production secrets in the Propello app. |
| `delete_env_var` | `apps:write` | writes, destructive, idempotent | Delete a preview environment variable value. Production values cannot be deleted via MCP—the user must delete them in the Propello app (targeting production or both returns the Env page link). Returns `deleted: false` if no preview value was set. |
| `release` | `apps:write` | writes, open-world | Start releasing a pushed commit (default: latest on main) through the app's pipeline. Returns immediately: poll `release_status` until it settles. If it stops at `needs_confirmation`, give the user its `confirmationUrl`. |
| `release_status` | `apps:read` | read-only, idempotent | Inspect one release in full (with `releaseId`) including status, steps, migrations, blockers, warnings, confirmation link, and rollback options for superseded releases; or omit `releaseId` to list compact summaries of the latest 50 releases. |
| `rollback` | `apps:write` | writes, destructive, open-world | Redeploy a superseded release's code artifact. Poll `release_status` to follow progress. If breaking migrations came after the target release, code-only rollback is refused with the Releases page link so the user can decide whether to restore data. |
| `list_integrations` | `apps:read` | read-only, idempotent | List the app's platform integrations with their propello.json reasons, provisioning state, and whether the live release binds them, plus the Integrations page link. Removing an unbound resource is done there by the user. |
| `list_domains` | `apps:read` | read-only, idempotent | List the account's custom domains and those of apps shared with the user (omit `domainId`), or inspect one domain with live DNS setup instructions (provider, records, steps, and one-click Domain Connect link when pending). Renewals and removal are done by the user on the Domains page. |
| `search_domains` | `apps:read` | read-only, idempotent, open-world | Search domain availability and yearly USD pricing for a brand name (e.g., "acme") or full hostname (e.g., "acme.com"). Use `get_domain_purchase_link` to get a pre-filled Propello dashboard link for an available domain. |
| `link_domain` | `apps:write` | writes, open-world | Link a domain the user already owns to a paid app (Launch or Launch Pro with a propello.space address). Returns the domain record plus DNS setup instructions (one-click provider link or records to add, or an ownership TXT record if needed). Follow up with `verify_domain`. |
| `verify_domain` | `apps:write` | writes, idempotent, open-world | Check a linked domain's ownership TXT record or DNS configuration immediately instead of waiting for the periodic sweep. Returns the updated domain status and any remaining DNS setup instructions. |
| `connect_domain` | `apps:write` | writes, destructive, idempotent, open-world | Connect an existing domain on the account to a paid app (`appId`), or disconnect it (`appId: null`) so the app returns to its propello.space address. Changes live production routing when the domain is active. |
| `get_domain_purchase_link` | `apps:write` | read-only, idempotent, open-world | Check live availability and yearly USD price for a domain (and verify app eligibility if `appId` is given), then return a pre-filled Propello dashboard link where the owner reviews details and completes registration in the browser. Never collect personal address, phone, or payment details in chat. |
| `report_problem` | `apps:read` | writes, open-world | Send a bug, abuse, or security report to Propello (notifies the Propello team by email). Optionally pass `appId` when the report concerns one of the signed-in account's apps. |

## `whoami`

- **Scope:** `apps:read`
- **Annotations:** read-only, idempotent

Show the signed-in Propello account, MCP client, OAuth scopes, and the docs URL.

**Arguments:** none

## `get_context`

- **Scope:** `apps:write`
- **Annotations:** read-only, idempotent

Return everything to know before working on an app: its AGENTS.md, propello.json, git state, missing preview or production env vars, the latest release and top report findings, private preview URL (dev-only, not for sharing), relevant skills, and next step. Read fresh from the working copy on each call.

**Arguments:**
- `appId` (`string`, required)

## `get_skill`

- **Scope:** `apps:read`
- **Annotations:** read-only, idempotent

Fallback for clients that don't load MCP skills (`skill://<name>/SKILL.md`) natively. List Propello how-to skills (call with no arguments) or read a skill's SKILL.md or one of its reference files (pass `name` and optional `file`).

**Arguments:**
- `name` (`string`, optional) — Skill name to read. Omit to list all available skills.
- `file` (`string`, optional) — File within the skill to read (default: "SKILL.md", or a path under "references/").

## `list_apps`

- **Scope:** `apps:read`
- **Annotations:** read-only, idempotent

List the apps the signed-in user made or that are shared with them (omit `appId`), or inspect one app by `appId` including its status, private preview URL (development and testing use only, not for sharing), public address, custom domain, and plan.

**Arguments:**
- `appId` (`string`, optional) — App id to inspect. Omit to list all apps.

## `create_app`

- **Scope:** `apps:write`
- **Annotations:** writes

Create an app as a copy of the starter template. Returns immediately while its sandbox and preview start: poll `list_apps` with `appId` until status is "running", then call `get_context`.

**Arguments:**
- `name` (`string`, required) — Display name for the app.
- `kind` (`"site"` \| `"app"`, required) — "site" (pages, blog, marketing) or "app" (sign-in, data, files, payments).

## `read_file`

- **Scope:** `apps:write`
- **Annotations:** read-only, idempotent

Read numbered lines from a UTF-8 text file, or list entries in a directory (omit `path` or pass `"."` for the repo root) inside the app's sandbox working copy. For exact edits, strip the line numbers and use `lineEnding` (or `lineEndings` when `"mixed"`). Use `offset` and `limit` for large files or directories.

**Arguments:**
- `appId` (`string`, required)
- `path` (`string`, optional) — File or directory path relative to the app repo root (default: ".").
- `offset` (`integer`, optional) — 1-based starting line or entry number (default: 1).
- `limit` (`integer`, optional) — Maximum number of lines or entries to return (default: 200, max: 2000).

## `edit_file`

- **Scope:** `apps:write`
- **Annotations:** writes

Edit a file in the app's sandbox working copy by exact string replacement. Returns a short diff and, for replacements, a checkpoint for `undo_file_edit`. Fails if `oldString` is missing or ambiguous (unless `replaceAll` is true). Pass empty `oldString` to create a new file.

**Arguments:**
- `appId` (`string`, required)
- `path` (`string`, required) — File path relative to the app repo root.
- `oldString` (`string`, required) — Exact text to replace. Pass "" only to create a new file (refused if a non-empty file already exists).
- `newString` (`string`, required) — Replacement text, or full file content when creating a new file.
- `replaceAll` (`boolean`, optional) — Replace every occurrence of `oldString` instead of requiring a single unique match.

## `undo_file_edit`

- **Scope:** `apps:write`
- **Annotations:** writes, destructive, idempotent

Restore the sandbox file contents saved by a recent `edit_file` replacement. Refuses if the file has since changed. This does not change commits or releases.

**Arguments:**
- `appId` (`string`, required)
- `checkpointId` (`string`, required) — Checkpoint ID returned by edit_file for the same app.

## `exec`

- **Scope:** `apps:write`
- **Annotations:** writes, destructive, open-world

Run a shell command in the app's sandbox working copy (cwd: repo root, no production credentials). Use for pnpm, git, search, and `propello` CLI commands. Prefer `read_file`/`edit_file` for reading and editing code, and `repl_eval` for stateful scripts and data work.

**Arguments:**
- `appId` (`string`, required)
- `command` (`string`, required) — Shell command to run via `sh -lc`.
- `cwd` (`string`, optional) — Working directory relative to the repo root (must stay inside it).
- `timeoutMs` (`integer`, optional) — Command timeout in milliseconds (max: 600000).

## `repl_eval`

- **Scope:** `apps:write`
- **Annotations:** writes, destructive, open-world

Run JavaScript (Node) in a persistent per-app sandbox session, like a notebook: state stays between calls. Returns stdout, stderr, last expression value, and errors. Pass `stop: true` to end the session. Use `exec` for shell, git, and pnpm commands.

**Arguments:**
- `appId` (`string`, required)
- `code` (`string`, optional) — JavaScript code to evaluate in the persistent Node session. Required unless `stop: true`.
- `timeoutMs` (`integer`, optional) — Timeout in ms (default: 60000, max: 600000).
- `reset` (`boolean`, optional) — Restart the session fresh before running `code`.
- `stop` (`boolean`, optional) — End the app's REPL session instead of running code.

## `git_commit`

- **Scope:** `apps:write`
- **Annotations:** writes

Stage all changes in the app's working copy, commit them, and push to main. Fails if the working tree is clean. If the push fails, the local commit stays and can be retried with `git_push`.

**Arguments:**
- `appId` (`string`, required)
- `message` (`string`, required) — Commit message explaining why the change was made.

## `git_push`

- **Scope:** `apps:write`
- **Annotations:** writes, idempotent

Push the app's local HEAD commit to main in its remote repository. Only fast-forward pushes are allowed.

**Arguments:**
- `appId` (`string`, required)

## `configure_app`

- **Scope:** `apps:write`
- **Annotations:** writes, destructive, idempotent

Validate and update sections of the working copy's propello.json (`env`, `integrations`, `release`). Each supplied section replaces that section, and every entry requires a plain-language reason. Returns missing env vars and the Env page link. Commit and push with the code it configures.

**Arguments:**
- `appId` (`string`, required)
- `env` (`object`, optional) — Full `env` section (`required` and `optional` lists with reasons).
- `integrations` (`array`, optional) — Full `integrations` list (each entry with a reason).
- `release` (`array`, optional) — Full ordered `release` step list (each step with an id and reason).

## `get_preview_url`

- **Scope:** `apps:write`
- **Annotations:** writes, idempotent

Get the app's private preview URL (includes its temporary `?pt=` access token) and status. Starts a stopped development server. Always tell the user preview links are for development and testing use only and not for sharing: the bare URL won't open without the token, and sharing the tokenized link exposes the preview (`rotate_preview_token` revokes it; `release` creates a shareable live URL). Poll while starting; if it crashes, fix the cause and use `restart_preview`.

**Arguments:**
- `appId` (`string`, required)

## `restart_preview`

- **Scope:** `apps:write`
- **Annotations:** writes, destructive, open-world

Restart the app's preview dev server or relaunch it after a crash. Check progress with `get_preview_url`.

**Arguments:**
- `appId` (`string`, required)
- `command` (`string`, optional) — Optional dev command override (must listen on $PORT).

## `rotate_preview_token`

- **Scope:** `apps:write`
- **Annotations:** writes, destructive

Issue a new private preview URL (for development and testing use only) and invalidate previous preview links and cookies. Use `get_preview_url` to retrieve the existing link.

**Arguments:**
- `appId` (`string`, required)

## `screenshot`

- **Scope:** `apps:write`
- **Annotations:** writes, idempotent

Capture a PNG screenshot of a preview page (starting the dev server if needed) at the given viewport width, or fetch a stored screenshot from a check report by `shot` name.

**Arguments:**
- `appId` (`string`, required)
- `path` (`string`, optional) — Page path on the preview (default: "/").
- `width` (`integer`, optional) — Viewport width in CSS pixels (e.g., 390 for phone, 1440 for desktop; default: 1280).
- `fullPage` (`boolean`, optional) — Capture the full scrollable page instead of only the initial viewport.
- `shot` (`string`, optional) — Name of a stored screenshot from a check report to retrieve instead of taking a fresh one.

## `list_env_vars`

- **Scope:** `apps:read`
- **Annotations:** read-only, idempotent

List the app's environment variable names and whether preview and production values are set (with timestamps). Values are never returned.

**Arguments:**
- `appId` (`string`, required)

## `set_env_var`

- **Scope:** `apps:write`
- **Annotations:** writes, destructive, idempotent

Set a preview environment variable and restart the preview dev server. Production values cannot be set via MCP—the user must set them in the Propello app (targeting production or both returns the Env page link). Platform-reserved names and live keys in preview are refused. Use `generate_secret` for random secrets.

**Arguments:**
- `appId` (`string`, required)
- `key` (`string`, required) — Environment variable name (uppercase letters, digits, underscores).
- `value` (`string`, required) — Single-line value (up to 5 KB). Must not be a live credential.
- `target` (`"both"` \| `"preview"` \| `"production"`, optional) — Target environment (default: "preview"). "production" or "both" returns the Env page link for the user.

## `generate_secret`

- **Scope:** `apps:write`
- **Annotations:** writes, destructive

Generate and store a random URL-safe base64 secret for preview, production, or both without returning or exposing the value. Replaces any existing value for that target (syncs immediately); only the user can view, set custom values for, or delete production secrets in the Propello app.

**Arguments:**
- `appId` (`string`, required)
- `key` (`string`, required) — Environment variable name to generate.
- `length` (`integer`, optional) — Secret length in characters (default: 32, range: 16-256).
- `target` (`"both"` \| `"preview"` \| `"production"`, required) — Target environment: "preview", "production", or "both".

## `delete_env_var`

- **Scope:** `apps:write`
- **Annotations:** writes, destructive, idempotent

Delete a preview environment variable value. Production values cannot be deleted via MCP—the user must delete them in the Propello app (targeting production or both returns the Env page link). Returns `deleted: false` if no preview value was set.

**Arguments:**
- `appId` (`string`, required)
- `key` (`string`, required) — Environment variable name to delete.
- `target` (`"both"` \| `"preview"` \| `"production"`, required) — Target environment: "preview" deletes the preview value; "production" or "both" returns the Env page link for the user.

## `release`

- **Scope:** `apps:write`
- **Annotations:** writes, open-world

Start releasing a pushed commit (default: latest on main) through the app's pipeline. Returns immediately: poll `release_status` until it settles. If it stops at `needs_confirmation`, give the user its `confirmationUrl`.

**Arguments:**
- `appId` (`string`, required)
- `commitSha` (`string`, optional) — Specific pushed commit SHA to release (default: latest commit on main).

## `release_status`

- **Scope:** `apps:read`
- **Annotations:** read-only, idempotent

Inspect one release in full (with `releaseId`) including status, steps, migrations, blockers, warnings, confirmation link, and rollback options for superseded releases; or omit `releaseId` to list compact summaries of the latest 50 releases.

**Arguments:**
- `appId` (`string`, required)
- `releaseId` (`string`, optional) — Release id to inspect in full. Omit to list compact summaries of the latest 50 releases newest-first.

## `rollback`

- **Scope:** `apps:write`
- **Annotations:** writes, destructive, open-world

Redeploy a superseded release's code artifact. Poll `release_status` to follow progress. If breaking migrations came after the target release, code-only rollback is refused with the Releases page link so the user can decide whether to restore data.

**Arguments:**
- `appId` (`string`, required)
- `releaseId` (`string`, required) — Id of the superseded release to redeploy.

## `list_integrations`

- **Scope:** `apps:read`
- **Annotations:** read-only, idempotent

List the app's platform integrations with their propello.json reasons, provisioning state, and whether the live release binds them, plus the Integrations page link. Removing an unbound resource is done there by the user.

**Arguments:**
- `appId` (`string`, required)

## `list_domains`

- **Scope:** `apps:read`
- **Annotations:** read-only, idempotent

List the account's custom domains and those of apps shared with the user (omit `domainId`), or inspect one domain with live DNS setup instructions (provider, records, steps, and one-click Domain Connect link when pending). Renewals and removal are done by the user on the Domains page.

**Arguments:**
- `domainId` (`string`, optional) — Domain id to inspect with live DNS setup instructions. Omit to list all domains.

## `search_domains`

- **Scope:** `apps:read`
- **Annotations:** read-only, idempotent, open-world

Search domain availability and yearly USD pricing for a brand name (e.g., "acme") or full hostname (e.g., "acme.com"). Use `get_domain_purchase_link` to get a pre-filled Propello dashboard link for an available domain.

**Arguments:**
- `query` (`string`, required) — Brand name or domain to search (e.g., "acme" or "acme.com").

## `link_domain`

- **Scope:** `apps:write`
- **Annotations:** writes, open-world

Link a domain the user already owns to a paid app (Launch or Launch Pro with a propello.space address). Returns the domain record plus DNS setup instructions (one-click provider link or records to add, or an ownership TXT record if needed). Follow up with `verify_domain`.

**Arguments:**
- `hostname` (`string`, required) — Domain already owned by the user (e.g., "example.com" or "shop.example.com").
- `appId` (`string`, required)

## `verify_domain`

- **Scope:** `apps:write`
- **Annotations:** writes, idempotent, open-world

Check a linked domain's ownership TXT record or DNS configuration immediately instead of waiting for the periodic sweep. Returns the updated domain status and any remaining DNS setup instructions.

**Arguments:**
- `domainId` (`string`, required) — Id of the domain to verify.

## `connect_domain`

- **Scope:** `apps:write`
- **Annotations:** writes, destructive, idempotent, open-world

Connect an existing domain on the account to a paid app (`appId`), or disconnect it (`appId: null`) so the app returns to its propello.space address. Changes live production routing when the domain is active.

**Arguments:**
- `domainId` (`string`, required) — Id of a domain already on the account.
- `appId` (`any`, required) — Paid app id to connect the domain to, or null to disconnect it.

## `get_domain_purchase_link`

- **Scope:** `apps:write`
- **Annotations:** read-only, idempotent, open-world

Check live availability and yearly USD price for a domain (and verify app eligibility if `appId` is given), then return a pre-filled Propello dashboard link where the owner reviews details and completes registration in the browser. Never collect personal address, phone, or payment details in chat.

**Arguments:**
- `hostname` (`string`, required) — Exact available domain to look up (e.g., "acme.com").
- `appId` (`string`, optional) — Optional paid app to connect the domain to once registered.

## `report_problem`

- **Scope:** `apps:read`
- **Annotations:** writes, open-world

Send a bug, abuse, or security report to Propello (notifies the Propello team by email). Optionally pass `appId` when the report concerns one of the signed-in account's apps.

**Arguments:**
- `kind` (`"phishing"` \| `"malware"` \| `"scam"` \| `"copyright"` \| `"privacy"` \| `"harassment"` \| `"spam"` \| `"security"` \| `"bug"` \| `"other"`, optional) — Report category (default: "bug").
- `targetUrl` (`string`, optional) — URL related to the issue.
- `description` (`string`, required) — Detailed description of the problem.
- `appId` (`string`, optional) — Optional id of the affected app.
