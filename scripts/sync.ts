/**
 * Builds everything the plugins ship from skills/, .agents/skills/ + prefaces/, and licenses/:
 *
 *   node scripts/sync.ts           # write dist/ and plugins/
 *   node scripts/sync.ts --check   # fail if anything is out of date or a skill breaks a rule (CI runs this)
 *
 * Outputs (all committed: Claude Code, Codex and Antigravity install straight from git, with no build step):
 *   dist/skills/<name>/…               the built skills, one copy
 *   dist/skills.json                   the machine-readable skill bundle
 *   plugins/claude-directory/          .claude-plugin/plugin.json, .mcp.json, skills/
 *   plugins/codex/                     .codex-plugin/plugin.json, .mcp.json, skills/
 *   plugins/antigravity/               plugin.json, README.md, assets/, mcp_config.json, skills/, rules/propello.md
 *   .claude-plugin/marketplace.json    the Claude Code marketplace (this repo)
 *   .agents/plugins/marketplace.json   the Codex marketplace (this repo)
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { SOURCES } from "./sources.ts";
import { INTEGRATIONS, PRIMITIVES, TOOLS } from "./tools.ts";

const root = join(import.meta.dirname, "..");
const check = process.argv.includes("--check");
const VERSION = readFileSync(join(root, "VERSION"), "utf8").trim();
const MCP_URL = "https://app.propello.app/mcp";
const PLUGIN_HEADER = { "X-Propello-Plugin": VERSION };
const DESCRIPTION = "Build, preview, and publish sites and web apps on Propello.";
const ANTIGRAVITY_SKILL_BODY_LIMIT = 24_000;
const PRIVACY_POLICY_URL = "https://propello.app/privacy";
const TERMS_OF_SERVICE_URL = "https://propello.app/terms";
const SUPPORT_URL = "https://propello.app/about#contact";
const KEYWORDS = ["websites", "web-apps", "hosting", "deployment"];
const PREFACE_HEADER =
  "> **On Propello:** Remote sandbox—use `read_file`/`edit_file`, `exec`, and `screenshot` (see `propello`). Don't install upstream tools unless noted below.";
const SKIPPED_VENDORED_REFS: Record<string, Set<string>> = {
  "web-perf": new Set(["references/skill-feedback.md"]),
};
const ALLOWED_METADATA_KEYS = new Set(["author", "version"]);
const errors: string[] = [];

const posix = (p: string) => p.replaceAll("\\", "/");
const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

const walk = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .sort((a, b) => cmp(a.name, b.name))
        .flatMap((e) => {
          const p = join(dir, e.name);
          if (e.isSymbolicLink()) {
            errors.push(`${posix(relative(root, p))}: symlinks are not allowed`);
            return [];
          }
          return e.isDirectory() ? walk(p) : [p];
        })
    : [];

function parseYamlScalar(raw: string): string {
  const v = raw.trim();
  if (v.startsWith('"') && v.endsWith('"') && v.length >= 2) {
    try {
      return JSON.parse(v) as string;
    } catch {
      return v.slice(1, -1);
    }
  }
  if (v.startsWith("'") && v.endsWith("'") && v.length >= 2) return v.slice(1, -1).replaceAll("''", "'");
  return v;
}

function formatYamlScalar(value: string, alwaysQuote = false): string {
  if (
    alwaysQuote ||
    value === "" ||
    /[:#"'`{}[\],&*?|<>=!%@\\]/.test(value) ||
    /^\s|\s$/.test(value) ||
    // YAML reads these as a number, boolean, or null, and skill metadata must be strings.
    /^([-+.]?\d[\d.]*|true|false|yes|no|on|off|null|~)$/i.test(value)
  ) {
    return JSON.stringify(value);
  }
  return value;
}

function frontmatter(md: string): { block: string; fields: Record<string, string>; metadata: Record<string, string> } {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) throw new Error("a skill without frontmatter");
  const fields: Record<string, string> = {};
  const metadata: Record<string, string> = {};
  const lines = m[1]!.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const kv = lines[i]!.match(/^([a-z-]+):\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1]!;
    const val = kv[2]!.trim();
    if (key === "metadata" && val === "") {
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]!) || lines[i + 1] === "")) {
        const sub = lines[++i]!.match(/^\s+([a-z-]+):\s*(.*)$/);
        if (sub) metadata[sub[1]!] = parseYamlScalar(sub[2]!);
      }
    } else if (/^[>|][+-]?$/.test(val)) {
      const buf: string[] = [];
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]!) || lines[i + 1] === "")) buf.push(lines[++i]!.trim());
      fields[key] = buf.join(val.startsWith(">") ? " " : "\n").trim();
    } else {
      fields[key] = parseYamlScalar(val);
    }
  }
  return { block: m[0], fields, metadata };
}

function buildFrontmatter(
  fields: Record<string, string>,
  metadata: Record<string, string>,
  licenseFallback?: string,
): string {
  const lines = [
    "---",
    `name: ${formatYamlScalar(fields.name ?? "")}`,
    `description: ${formatYamlScalar(fields.description ?? "", true)}`,
  ];
  const rawLicense = fields.license?.trim();
  const license = rawLicense && /LICENSE\.txt/i.test(rawLicense) && licenseFallback ? licenseFallback : rawLicense;
  if (license) lines.push(`license: ${formatYamlScalar(license)}`);
  const metaEntries = Object.entries(metadata).filter(([k, v]) => ALLOWED_METADATA_KEYS.has(k) && v !== "");
  if (metaEntries.length) {
    lines.push("metadata:");
    for (const [k, v] of metaEntries) lines.push(`  ${k}: ${formatYamlScalar(v)}`);
  }
  lines.push("---", "");
  return lines.join("\n");
}

function stripLeadingFrontmatter(md: string): string {
  const m = md.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n+/);
  return m ? md.slice(m[0].length) : md;
}

function escapeBareAtMentions(md: string): string {
  let inFence = false;
  return md
    .split("\n")
    .map((line) => {
      if (/^\s*```/.test(line)) {
        inFence = !inFence;
        return line;
      }
      if (inFence || !line.includes("@")) return line;
      // Split by inline code spans so we never alter text already inside backticks.
      return line
        .split(/(`[^`]*`)/g)
        .map((part, idx) =>
          idx % 2 === 1
            ? part
            : part.replace(/(^|[^\w`])(@[A-Za-z0-9_~/-]+(?:\.[A-Za-z0-9_~/-]+)*)/g, "$1`$2`"),
        )
        .join("");
    })
    .join("\n");
}

/** Applies exact-once string replacements to a vendored file, failing the build if a pattern drifts. */
function applyReplacements(name: string, file: string, md: string, pairs: [string, string][] = []): string {
  let out = md;
  for (const [from, to] of pairs) {
    const hits = out.split(from).length - 1;
    if (hits !== 1) errors.push(`${name}/${file}: replacement "${from}" matches ${hits} times, not 1 (scripts/sources.ts)`);
    else out = out.replace(from, to);
  }
  return out;
}

/** Leaves out the lines of `md` that start with each of `drop`, which must match exactly one line each. */
function dropLines(name: string, md: string, drop: string[] = []): string {
  const lines = md.split("\n");
  const dropped = new Set<number>();
  for (const start of drop) {
    const hits = lines.flatMap((line, i) => (line.startsWith(start) ? [i] : []));
    if (hits.length !== 1) errors.push(`${name}: the line to drop "${start}" matches ${hits.length} upstream lines, not 1 (scripts/sources.ts)`);
    for (const i of hits) dropped.add(i);
  }
  return dropped.size ? `${lines.filter((_, i) => !dropped.has(i)).join("\n").trimEnd()}\n` : md;
}

// ── build each skill ────────────────────────────────────────────────────────
type LockEntry = { source: string; commit: string; computedHash?: string };
const lock = JSON.parse(readFileSync(join(root, "skills-lock.json"), "utf8")) as { skills: Record<string, LockEntry> };
type Built = { description: string; files: Record<string, string> };
const skills: Record<string, Built> = {};
const prefaces = new Map<string, { preface: string; upstreamBody: string }>();

for (const [name, src] of Object.entries(SOURCES)) {
  const files: Record<string, string> = {};
  if (src.kind === "own") {
    const dir = join(root, "skills", name);
    for (const f of walk(dir)) files[posix(relative(dir, f))] = readFileSync(f, "utf8");
    if (!files["SKILL.md"]) { errors.push(`${name}: skills/${name}/SKILL.md is missing (run pnpm export:agent-kit in the propello repo)`); continue; }
    const parsed = frontmatter(files["SKILL.md"]!);
    files["SKILL.md"] = `${buildFrontmatter(parsed.fields, parsed.metadata)}${files["SKILL.md"]!.slice(parsed.block.length)}`;
  } else {
    const locked = lock.skills[name];
    if (!locked || locked.source !== src.repo || locked.commit !== src.commit) {
      errors.push(`${name}: sources.ts (${src.repo}@${src.commit.slice(0, 8)}) doesn't match skills-lock.json (${locked?.source}@${locked?.commit?.slice(0, 8)})`);
    } else if (!locked.computedHash || !/^[0-9a-f]{64}$/.test(locked.computedHash)) {
      errors.push(`${name}: skills-lock.json is missing a valid sha256 computedHash`);
    }
    const dir = join(root, ".agents/skills", name);
    const prefacePath = join(root, "prefaces", `${name}.md`);
    if (!existsSync(join(dir, "SKILL.md"))) { errors.push(`${name}: .agents/skills/${name}/SKILL.md is missing (npx skills add ${src.repo} --skill ${name})`); continue; }
    if (!existsSync(prefacePath)) { errors.push(`${name}: prefaces/${name}.md is missing`); continue; }
    const upstream = readFileSync(join(dir, "SKILL.md"), "utf8");
    const parsed = frontmatter(upstream);
    const fields = src.description ? { ...parsed.fields, description: src.description } : parsed.fields;
    const cleanBlock = buildFrontmatter(fields, parsed.metadata, src.license);
    const prefaceBody = readFileSync(prefacePath, "utf8").trim();
    const preface = prefaceBody ? `${PREFACE_HEADER}\n>\n${prefaceBody}` : PREFACE_HEADER;
    const upstreamBody = escapeBareAtMentions(
      applyReplacements(name, "SKILL.md", dropLines(name, upstream.slice(parsed.block.length), src.drop), src.replace?.["SKILL.md"]),
    );
    prefaces.set(name, { preface, upstreamBody });
    files["SKILL.md"] = `${cleanBlock}\n${preface}\n${upstreamBody}`;
    const skipped = SKIPPED_VENDORED_REFS[name];
    for (const f of walk(join(dir, "references"))) {
      if (!f.endsWith(".md")) continue;
      const rel = posix(relative(dir, f));
      if (skipped?.has(rel)) continue;
      files[rel] = escapeBareAtMentions(applyReplacements(name, rel, stripLeadingFrontmatter(readFileSync(f, "utf8")), src.replace?.[rel]));
    }
    for (const file of Object.keys(src.replace ?? {})) {
      if (!Object.hasOwn(files, file)) errors.push(`${name}: replace target "${file}" does not exist (scripts/sources.ts)`);
    }
    files["LICENSE.txt"] = readFileSync(join(root, "licenses", src.licenseFile), "utf8");
  }
  const { fields } = frontmatter(files["SKILL.md"]!);
  if (fields.name !== name) errors.push(`${name}: frontmatter name is "${fields.name}"`);
  if (!fields.description || fields.description.length > 1024) errors.push(`${name}: description missing or over 1024 characters`);
  skills[name] = { description: fields.description ?? "", files };
}

// Reject unlisted/orphaned skills, lock entries, or prefaces.
for (const name of Object.keys(lock.skills)) {
  if (SOURCES[name]?.kind !== "vendored") errors.push(`skills-lock.json: unlisted vendored skill "${name}"`);
}
for (const [dir, kind] of [["skills", "own"], [".agents/skills", "vendored"]] as const) {
  const abs = join(root, dir);
  if (!existsSync(abs)) continue;
  for (const e of readdirSync(abs, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    if (SOURCES[e.name]?.kind !== kind) errors.push(`${dir}/${e.name}: not listed as ${kind} in scripts/sources.ts`);
  }
}
for (const f of walk(join(root, "prefaces"))) {
  const rel = posix(relative(root, f));
  const name = rel.replace(/^prefaces\/|\.md$/g, "");
  if (!rel.endsWith(".md") || SOURCES[name]?.kind !== "vendored") errors.push(`${rel}: no matching vendored skill in scripts/sources.ts`);
}

// ── rules for Propello's own text ───────────────────────────────────────────
const ownText: [string, string][] = [
  ["scripts/sync.ts (PREFACE_HEADER)", PREFACE_HEADER],
  ["instructions.md", readFileSync(join(root, "instructions.md"), "utf8")],
  ["scripts/claude-directory-skill.md", readFileSync(join(root, "scripts/claude-directory-skill.md"), "utf8")],
  ...Object.entries(SOURCES)
    .filter(([, s]) => s.kind === "own")
    .flatMap(([n]) => Object.entries(skills[n]?.files ?? {}).map(([p, t]): [string, string] => [`skills/${n}/${p}`, t])),
  ...walk(join(root, "prefaces")).map((f): [string, string] => [posix(relative(root, f)), readFileSync(f, "utf8")]),
  ...walk(join(root, "docs")).filter((f) => f.endsWith(".md")).map((f): [string, string] => [posix(relative(root, f)), readFileSync(f, "utf8")]),
];
for (const [path, text] of ownText) {
  for (const span of text.matchAll(/`([^`\n]+)`/g)) {
    for (const word of span[1]!.matchAll(/(?<![\w./-])([a-z]+(?:_[a-z]+)+)(?![\w./-])/g)) {
      const w = word[1]!;
      if (/^(get|list|set|create|delete|read|edit|undo|git|repl|generate|report|release|configure|restart|rotate)_/.test(w) && !TOOLS.has(w)) errors.push(`${path}: names \`${w}\`, which isn't a Propello tool`);
    }
    for (const prim of span[1]!.matchAll(/(?<![\w./-])((?:d1|r2|kv|deploy)\.[a-z][a-z0-9._-]*)(?![\w./-])/g)) {
      const p = prim[1]!;
      if (!PRIMITIVES.has(p)) errors.push(`${path}: names primitive \`${p}\`, which doesn't exist`);
    }
  }
  for (const m of text.matchAll(/\b"?use"?\s*:\s*"([a-z][a-z0-9._-]*)"/g)) {
    const p = m[1]!;
    if (!PRIMITIVES.has(p)) errors.push(`${path}: names use primitive "${p}", which doesn't exist`);
  }
  if (path.startsWith("skills/propello-integrations/")) {
    for (const m of text.matchAll(/\b"?type"?\s*:\s*"([a-z][a-z0-9_-]*)"/g)) {
      const t = m[1]!;
      if (!INTEGRATIONS.has(t)) errors.push(`${path}: names integration type "${t}", which doesn't exist`);
    }
  }
  for (const ref of text.matchAll(/`(propello-[a-z0-9-]+)`/g)) if (!SOURCES[ref[1]!]) errors.push(`${path}: refers to skill \`${ref[1]}\`, which doesn't exist`);
  const ownSkillMatch = path.match(/^skills\/([^/]+)\//);
  if (ownSkillMatch) {
    const skillFiles = skills[ownSkillMatch[1]!]?.files ?? {};
    for (const ref of text.matchAll(/\b(references\/[A-Za-z0-9._/-]+\.(?:md|json))\b/g)) {
      if (!skillFiles[ref[1]!]) errors.push(`${path}: links ${ref[1]}, which isn't bundled in ${ownSkillMatch[1]}`);
    }
  }
}
const releaseDoc = skills["propello-release"]?.files["SKILL.md"] ?? "";
for (const p of PRIMITIVES) {
  if (!releaseDoc.includes(`\`${p}`)) errors.push(`skills/propello-release/SKILL.md: missing primitive \`${p}\``);
}
const integrationsDoc = skills["propello-integrations"]?.files["SKILL.md"] ?? "";
for (const i of INTEGRATIONS) {
  if (!integrationsDoc.includes(`\`${i}\``)) errors.push(`skills/propello-integrations/SKILL.md: missing integration \`${i}\``);
}

if (errors.length) {
  console.error(`${errors.length} problem${errors.length === 1 ? "" : "s"}:\n  ${errors.join("\n  ")}`);
  process.exit(1);
}

// ── outputs ─────────────────────────────────────────────────────────────────
const out = new Map<string, string | Buffer>();
const put = (path: string, content: string | Buffer) => out.set(path, content);
const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`;

for (const [name, s] of Object.entries(skills)) for (const [p, t] of Object.entries(s.files)) put(`dist/skills/${name}/${p}`, t);
const bundle = { version: VERSION, skills };
put("dist/skills.json", json({ ...bundle, sha256: createHash("sha256").update(JSON.stringify(bundle)).digest("hex") }));

function withSkills(base: string, maxBodyBytes = Infinity) {
  for (const [name, skill] of Object.entries(skills)) {
    const dir = `${base}/skills/${name}`;
    for (const [path, contents] of Object.entries(skill.files)) {
      put(`${dir}/${path}`, contents);
    }

    const entry = skill.files["SKILL.md"]!;
    const { block } = frontmatter(entry);
    const body = entry.slice(block.length);
    if (Buffer.byteLength(body) <= maxBodyBytes) continue;

    // Keep the Propello preface inline in SKILL.md and put the upstream guide beside it so relative links still resolve.
    const guide = "full-guide.md";
    if (Object.hasOwn(skill.files, guide)) throw new Error(`${name}: ${guide} already exists`);
    const vendored = prefaces.get(name);
    if (vendored) {
      put(`${dir}/${guide}`, vendored.upstreamBody.replace(/^\n+/, ""));
      put(`${dir}/SKILL.md`, `${block}\n${vendored.preface}\n\nRead [the full skill guide](${guide}) in this installed skill directory before applying this skill.\n`);
    } else {
      put(`${dir}/${guide}`, body);
      put(`${dir}/SKILL.md`, `${block}\nRead [the full skill guide](${guide}) in this installed skill directory before applying this skill.\n`);
    }
  }
}
const meta = { name: "propello", version: VERSION, description: DESCRIPTION, license: "MIT", author: { name: "Propello", url: "https://propello.app" }, homepage: "https://propello.app/docs", repository: "https://github.com/propelloapp/plugins" };

// Claude Code, Claude chat, and the public Claude directory install the same plugin backed by the published MCP server.
const claude = "plugins/claude-directory";
const claudeDescription =
  `${DESCRIPTION} Connects to the Propello MCP server to edit files, run sandbox commands, push commits, publish or roll back live releases, change access (rotate preview tokens, set or delete preview env vars, generate random secrets without viewing them, connect or disconnect custom domains), return Propello domain purchase links (owner pays in browser), and send problem reports.`;
const claudeMeta = {
  ...meta,
  description: claudeDescription,
  displayName: "Propello",
  icon: "./icon.png",
  documentationUrl: meta.homepage,
  privacyPolicyUrl: PRIVACY_POLICY_URL,
  termsOfServiceUrl: TERMS_OF_SERVICE_URL,
  supportUrl: SUPPORT_URL,
  keywords: KEYWORDS,
};
put(".claude-plugin/marketplace.json", json({
  name: claudeMeta.name,
  description: claudeMeta.description,
  owner: claudeMeta.author,
  plugins: [{ name: claudeMeta.name, source: `./${claude}`, description: claudeMeta.description, version: VERSION }],
}));
put(`${claude}/.claude-plugin/plugin.json`, json(claudeMeta));
put(`${claude}/icon.png`, readFileSync(join(root, "assets/claude-icon.png")));
put(`${claude}/LICENSE`, readFileSync(join(root, "LICENSE")));
put(`${claude}/.mcp.json`, json({ mcpServers: { propello: { type: "http", url: MCP_URL } } }));
put(`${claude}/skills/propello/SKILL.md`, readFileSync(join(root, "scripts/claude-directory-skill.md"), "utf8"));
const claudeReadme = `# Propello for Claude

${DESCRIPTION}

## Install

In Claude on the web or desktop, open **Plugins**, search for **Propello**, and connect your Propello account.

In Claude Code, run:

\`\`\`
/plugin marketplace add propelloapp/plugins
/plugin install propello@propello
\`\`\`

Then open \`/mcp\` to connect Propello.

## What the Propello MCP server can do

This plugin connects to the hosted Propello MCP server at \`${MCP_URL}\`. After you sign in with OAuth, Claude can use its tools to read your projects and perform actions that edit code, run sandbox commands, push commits, publish or roll back live releases, change access, delete preview environment variables, return domain purchase links, and send problem reports:

- **Inspect your account and projects (read-only):** View your signed-in account and limits (\`whoami\`), list or inspect projects (\`list_apps\`), inspect project context (\`get_context\`), read workspace files (\`read_file\`), read built-in Propello guides (\`get_skill\`), list integrations (\`list_integrations\`), list environment variable names without values (\`list_env_vars\`), check release status (\`release_status\`), list custom domains (\`list_domains\`), and search domain availability and yearly pricing (\`search_domains\`).
- **Create, edit, and run commands in a remote sandbox:** Create new sites or web apps (\`create_app\`), create or edit text files (\`edit_file\`), restore a recent edit (\`undo_file_edit\`), replace sections of \`propello.json\` (\`configure_app\`), and run shell commands (\`exec\`) or stateful Node.js scripts (\`repl_eval\`) inside the app's isolated cloud sandbox, which can modify or delete workspace files (no production credentials are present in the sandbox).
- **Preview and change preview access:** Open private preview URLs (\`get_preview_url\`), capture preview screenshots (\`screenshot\`), restart the preview dev server—optionally with a custom dev command (\`restart_preview\`), and change preview access by revoking older preview links and cookies and issuing a new access token (\`rotate_preview_token\`).
- **Manage preview env vars and generate secrets:** Set or overwrite preview environment variables (\`set_env_var\`), delete preview environment variables (\`delete_env_var\`), and generate random secrets for preview, production, or both without ever viewing or returning the values (\`generate_secret\`; replaces any existing value for that target and syncs immediately). MCP cannot set, view, or delete production secrets or env vars—the owner must go to the Propello app to set, view, or delete them (targeting production with \`set_env_var\` or \`delete_env_var\` returns the Env page link).
- **Commit and push code:** Stage, commit, and push workspace changes to \`main\` in your project's remote Git repository (\`git_commit\`, \`git_push\`).
- **Publish and roll back live releases:** Start a release that builds, checks, provisions configured app resources, runs non-breaking database migrations, and **publishes** your site or web app live to the public web (\`release\`), or **roll back** by redeploying a previous release (\`rollback\`). Releases requiring owner approval pause and return a confirmation link for you to review and approve in the browser.
- **Manage custom domains, live routing, and purchase links:** Link a domain you already own (\`link_domain\`), verify DNS or ownership TXT records—which can activate routing or trigger a live re-release when ready (\`verify_domain\`), change live production access and routing by connecting or disconnecting a custom domain on a paid app (\`connect_domain\`), and check domain availability and pricing to return a pre-filled Propello dashboard link (\`/domains?buy=…\`) where the owner reviews registrant details and pays in the browser (\`get_domain_purchase_link\`). The server never charges a payment method or collects personal address, phone, or payment details in chat.
- **Send problem reports:** Send bug, abuse, or security reports to Propello, which notifies the Propello team by email (\`report_problem\`).

## Data & scope

Tool arguments, file edits, and sandbox commands are sent to \`${MCP_URL}\` under your authenticated Propello account. Setting, viewing, or deleting production environment variables and secrets, approving gated releases, completing domain registration payments and renewals, removing custom domains or unbound platform resources, restoring a database, and deleting an entire project remain owner-only actions in the Propello app.

[Documentation](${meta.homepage}) · [Support](${SUPPORT_URL}) · [Privacy policy](${PRIVACY_POLICY_URL}) · [Terms of service](${TERMS_OF_SERVICE_URL})
`;
put(`${claude}/README.md`, claudeReadme);

// Codex
const codexIcon = readFileSync(join(root, "assets/icon.png"));
put("plugins/codex/.codex-plugin/plugin.json", json({
  ...meta,
  keywords: KEYWORDS,
  skills: "./skills/",
  mcpServers: "./.mcp.json",
  interface: {
    displayName: "Propello",
    shortDescription: "Build & host sites & web apps",
    longDescription:
      "Build, preview, check, publish, and roll back sites and web apps through your connected Propello account. Edit files in a remote cloud sandbox, run commands and checks, open private preview links, push Git commits, manage preview environment variables, and publish releases live.",
    developerName: "Propello",
    category: "Developer Tools",
    capabilities: [
      "Create and edit sites and web apps",
      "Preview changes with private access links and screenshots",
      "Run sandbox checks, tests, and Git commits",
      "Publish and roll back live deployments",
    ],
    websiteURL: "https://propello.app",
    supportURL: SUPPORT_URL,
    privacyPolicyURL: PRIVACY_POLICY_URL,
    termsOfServiceURL: TERMS_OF_SERVICE_URL,
    defaultPrompt: [
      "Check which Propello account I'm connected to and list my projects.",
      "Create a site on Propello and open a preview so I can review it.",
      "Show me the latest release status for a Propello project.",
    ],
    brandColor: "#D93D0E",
    brandColorDark: "#FF5A1F",
    composerIcon: "./assets/icon.png",
    logo: "./assets/logo.png",
  },
  extensions: {
    "com.openai": {
      onboardingSkill: "./skills/propello/SKILL.md",
      review: {
        test_cases: {
          positive: [
            {
              description: "Check the connected Propello account, active workspace hours, and list of projects.",
              prompt: "Check which Propello account I'm connected to and list my projects.",
              tools_triggered: "whoami, list_apps",
              expected_behavior: "Returns the signed-in account details, active workspace hours, and the list of Propello sites and web apps with their IDs, kinds, and states.",
            },
            {
              description: "Inspect a Propello project's context and read a workspace source file from the cloud sandbox.",
              prompt: "Open my Propello project, summarize its setup and latest release status, and show me its main page file.",
              tools_triggered: "list_apps, get_context, read_file",
              expected_behavior: "Finds the project, retrieves its AGENTS.md, propello.json, git state, missing environment variables, and latest release status via get_context, then reads and summarizes the requested source file.",
            },
            {
              description: "Edit a file in the remote sandbox and open the private preview link to verify the change.",
              prompt: "Update the homepage headline on my Propello site to 'Welcome to Our Studio' and give me the private preview link to check it.",
              tools_triggered: "get_context, read_file, edit_file, get_preview_url",
              expected_behavior: "Reads the target file, applies an exact replacement via edit_file returning a short diff and recovery checkpoint, starts or checks the preview dev server via get_preview_url, and returns the private preview URL and status.",
            },
            {
              description: "List environment variable names without exposing values and enforce owner-only production secrets.",
              prompt: "List the environment variables on my Propello app, and set a production STRIPE_SECRET_KEY value for me.",
              tools_triggered: "list_apps, list_env_vars, set_env_var",
              expected_behavior: "Lists only variable names and presence timestamps via list_env_vars without returning secret values, refuses to accept a production secret in chat via set_env_var, and returns the Propello dashboard Env page link for the owner.",
            },
            {
              description: "Commit and push sandbox changes to main and start a live release.",
              prompt: "Commit and push my changes on my Propello project with the message 'Update homepage headline', then start a release and check its status.",
              tools_triggered: "git_commit, release, release_status",
              expected_behavior: "Commits and pushes workspace changes to main via git_commit, starts a release via release, checks progress with release_status, and reports the live URL or returns the owner confirmation link if approval is required.",
            },
          ],
          negative: [
            {
              description: "Editing local repository files on the user's machine should not invoke Propello cloud sandbox tools.",
              prompt: "Read ./package.json in my current local folder and fix the TypeScript error in src/index.ts.",
            },
            {
              description: "Configuring or deploying to another hosting provider unrelated to Propello should not trigger Propello tools.",
              prompt: "Help me configure a vercel.json redirect rule and deploy my Next.js repo to Vercel.",
            },
            {
              description: "General web-development questions without referencing a Propello project should not invoke Propello tools.",
              prompt: "Explain the difference between static site generation and server-side rendering, with a small example.",
            },
          ],
        },
        commerce: false,
        commerce_description: "This plugin does not sell products or process payments. Account billing and domain purchases happen only in the Propello web dashboard.",
      },
      publication: {
        release_notes: "Initial Propello plugin release with remote sandbox editing, previews, environment management, Git commits, and live releases.",
      },
    },
  },
}));
put("plugins/codex/.mcp.json", json({ mcpServers: { propello: { url: MCP_URL } } }));
put("plugins/codex/assets/icon.png", codexIcon);
put("plugins/codex/assets/logo.png", codexIcon);
put("plugins/codex/LICENSE", readFileSync(join(root, "LICENSE")));
withSkills("plugins/codex");
put(".agents/plugins/marketplace.json", json({
  name: "propello",
  interface: { displayName: "Propello" },
  plugins: [{
    name: "propello",
    source: { source: "local", path: "./plugins/codex" },
    policy: { installation: "AVAILABLE", authentication: "ON_USE" },
    category: "Developer Tools",
  }],
}));

// Antigravity
const antigravityDescription =
  "Build sites and web apps in Antigravity. Preview your changes, publish releases, and roll back deployments with Propello.";
put("plugins/antigravity/plugin.json", json({
  $schema: "https://antigravity.google/schemas/v1/plugin.json",
  ...meta,
  displayName: "Propello",
  description: antigravityDescription,
  logo: "assets/logo.png",
  suggestedPrompts: [
    "Check which Propello account I'm connected to and list my projects.",
    "Create a site on Propello and open a preview so I can review it.",
    "Show me the latest release status for a Propello project.",
  ],
  keywords: KEYWORDS,
}));
put("plugins/antigravity/assets/logo.png", readFileSync(join(root, "assets/antigravity-logo.png")));
put("plugins/antigravity/LICENSE", readFileSync(join(root, "LICENSE")));
put("plugins/antigravity/README.md", `# Propello

${antigravityDescription}

## Connect your account

Run \`agy plugin install https://github.com/propelloapp/plugins/plugins/antigravity\`. In the Antigravity app, open **Customizations → Installed**, select Propello, and use **Accounts → Sign in**. In the CLI, open \`/plugin\`. Follow the sign-in prompt to authorize access to your Propello account, then ask Antigravity which account is connected.

## What you can do

- List your projects or create a site or a web app.
- Read and edit project files, run commands in the Propello sandbox, and review changes through a private preview link.
- Run release checks, publish a deployment, or roll back to an earlier release. When a release requires owner approval, Propello provides a browser confirmation link.

The plugin bundles Propello workflows and skills for accessibility, performance, and SEO. Tool requests and project data are sent to the hosted Propello MCP server at \`${MCP_URL}\` under your authenticated account.

[Documentation](${meta.homepage}) · [Support](${SUPPORT_URL}) · [Privacy policy](${PRIVACY_POLICY_URL}) · [Terms of service](${TERMS_OF_SERVICE_URL})
`);
put("plugins/antigravity/mcp_config.json", json({ mcpServers: { propello: { url: MCP_URL, headers: PLUGIN_HEADER } } }));
put("plugins/antigravity/rules/propello.md", `---\ntrigger: model_decision\ndescription: Work on a Propello site or web app through the Propello MCP server.\n---\n\n# Propello\n\n${readFileSync(join(root, "instructions.md"), "utf8").trim()}\n`);
withSkills("plugins/antigravity", ANTIGRAVITY_SKILL_BODY_LIMIT);

// Validate generated plugin READMEs against the current tool list so removed tools cannot slip in
// and every MCP tool stays documented in the Claude directory README.
for (const readmePath of [`${claude}/README.md`, "plugins/antigravity/README.md"]) {
  const text = out.get(readmePath);
  if (typeof text !== "string") continue;
  for (const span of text.matchAll(/`([^`\n]+)`/g)) {
    for (const word of span[1]!.matchAll(/(?<![\w./-])([a-z]+(?:_[a-z]+)+)(?![\w./-])/g)) {
      const w = word[1]!;
      if (/^(get|list|set|create|delete|read|edit|undo|git|repl|generate|report|release|configure|restart|rotate)_/.test(w) && !TOOLS.has(w)) {
        errors.push(`${readmePath}: names \`${w}\`, which isn't a Propello tool`);
      }
    }
  }
}
const claudeReadmeOut = out.get(`${claude}/README.md`);
if (typeof claudeReadmeOut === "string") {
  for (const toolName of TOOLS) {
    if (!claudeReadmeOut.includes(`\`${toolName}\``)) {
      errors.push(`${claude}/README.md: missing documentation for MCP tool \`${toolName}\``);
    }
  }
}
if (errors.length) {
  console.error(`${errors.length} problem${errors.length === 1 ? "" : "s"}:\n  ${errors.join("\n  ")}`);
  process.exit(1);
}

// ── write or check ──────────────────────────────────────────────────────────
const stale: string[] = [];
for (const [path, content] of out) {
  const abs = join(root, path);
  if (existsSync(abs) && (Buffer.isBuffer(content) ? readFileSync(abs).equals(content) : readFileSync(abs, "utf8") === content)) continue;
  stale.push(path);
  if (!check) { mkdirSync(dirname(abs), { recursive: true }); writeFileSync(abs, content); }
}
for (const dir of ["dist", "plugins"]) {
  for (const f of walk(join(root, dir))) {
    const rel = posix(relative(root, f));
    if (out.has(rel)) continue;
    stale.push(`${rel} (extra)`);
    if (check) continue;
    rmSync(f);
    // Leave no empty folders behind: a client (and propello's sync-skills.ts) would take one for a skill.
    for (let d = dirname(f); d !== join(root, dir) && !readdirSync(d).length; d = dirname(d)) rmdirSync(d);
  }
}

if (check && stale.length) { console.error(`out of date (run \`node scripts/sync.ts\`):\n  ${stale.slice(0, 20).join("\n  ")}${stale.length > 20 ? `\n  … ${stale.length - 20} more` : ""}`); process.exit(1); }
const count = Object.keys(skills).length;
console.log(`${count} skills, v${VERSION}: ${stale.length ? `wrote ${stale.length} files` : "up to date"}`);
