/**
 * Builds everything the plugins ship from skills/, .agents/skills/ + prefaces/, and licenses/:
 *
 *   node scripts/sync.ts           # write dist/ and plugins/
 *   node scripts/sync.ts --check   # fail if anything is out of date or a skill breaks a rule (CI runs this)
 *
 * Outputs (all committed: Claude Code, Codex and Antigravity install straight from git, with no build step):
 *   dist/skills/<name>/…               the built skills, one copy
 *   dist/skills.json                   the machine-readable skill bundle
 *   plugins/claude-code/               .claude-plugin/plugin.json, .mcp.json, skills/
 *   plugins/codex/                     .codex-plugin/plugin.json, .mcp.json, skills/
 *   plugins/antigravity/               plugin.json, README.md, assets/, mcp_config.json, skills/, rules/propello.md
 *   .claude-plugin/marketplace.json    the Claude Code marketplace (this repo)
 *   .agents/plugins/marketplace.json   the Codex marketplace (this repo)
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { SOURCES } from "./sources.ts";
import { INTEGRATIONS, PRIMITIVES, TOOLS } from "./tools.ts";

const root = join(import.meta.dirname, "..");
const check = process.argv.includes("--check");
const VERSION = readFileSync(join(root, "VERSION"), "utf8").trim();
const MCP_URL = "https://app.propello.app/mcp";
const CLAUDE_DIRECTORY_MCP_URL = `${MCP_URL}/directory`;
const PLUGIN_HEADER = { "X-Propello-Plugin": VERSION };
const DESCRIPTION =
  "Build, preview, publish, and roll back Propello sites and web apps via the Propello MCP server: edit files, run sandbox commands, set or delete env vars and secrets, rotate preview access links, and send problem reports.";
const ANTIGRAVITY_SKILL_BODY_LIMIT = 24_000;
const CLAUDE_CODE_MAX_TEXT_BYTES = 500 * 1024;
const PRIVACY_POLICY_URL = "https://propello.app/privacy";
const TERMS_OF_SERVICE_URL = "https://propello.app/terms";
const SUPPORT_URL = "https://propello.app/about#contact";
const KEYWORDS = ["websites", "web-apps", "astro", "tanstack", "hosting", "deployment"];
const PREFACE_HEADER =
  "> **On Propello:** Remote sandbox—use `read_file`/`edit_file`, `exec`, and `screenshot` (see `propello`). Don't install upstream tools unless noted below.";
const GENERATED_REFS: Record<string, string[]> = {
  "propello-release": ["platform-reference.md", "propello-json.md"],
  "propello-integrations": ["platform-reference.md"],
};
const SKIPPED_VENDORED_REFS: Record<string, Set<string>> = {
  "web-perf": new Set(["references/skill-feedback.md"]),
};
const ALLOWED_METADATA_KEYS = new Set(["author", "version", "skills-version"]);
const errors: string[] = [];

const posix = (p: string) => p.replaceAll("\\", "/");
const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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
    /^\s|\s$/.test(value)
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

// ── build each skill ────────────────────────────────────────────────────────
type LockEntry = { source: string; commit: string; computedHash?: string };
const lock = JSON.parse(readFileSync(join(root, "skills-lock.json"), "utf8")) as { skills: Record<string, LockEntry> };
type Built = { description: string; appliesTo: string; files: Record<string, string> };
const skills: Record<string, Built> = {};
const prefaces = new Map<string, { preface: string; upstreamBody: string }>();

for (const [name, src] of Object.entries(SOURCES)) {
  const files: Record<string, string> = {};
  if (src.kind === "own") {
    const dir = join(root, "skills", name);
    for (const f of walk(dir)) files[posix(relative(dir, f))] = readFileSync(f, "utf8");
    for (const refFile of GENERATED_REFS[name] ?? []) {
      const genPath = join(root, "generated", refFile);
      if (!existsSync(genPath)) { errors.push(`${name}: restore the generated reference at generated/${refFile}`); continue; }
      files[`references/${refFile}`] = readFileSync(genPath, "utf8");
    }
    if (!files["SKILL.md"]) { errors.push(`${name}: skills/${name}/SKILL.md is missing`); continue; }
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
    const cleanBlock = buildFrontmatter(parsed.fields, parsed.metadata, src.license);
    const prefaceBody = readFileSync(prefacePath, "utf8").trim();
    const preface = prefaceBody ? `${PREFACE_HEADER}\n>\n${prefaceBody}` : PREFACE_HEADER;
    const upstreamBody = escapeBareAtMentions(upstream.slice(parsed.block.length));
    prefaces.set(name, { preface, upstreamBody });
    files["SKILL.md"] = `${cleanBlock}\n${preface}\n${upstreamBody}`;
    const skipped = SKIPPED_VENDORED_REFS[name];
    for (const f of walk(join(dir, "references"))) {
      if (!f.endsWith(".md")) continue;
      const rel = posix(relative(dir, f));
      if (skipped?.has(rel)) continue;
      files[rel] = escapeBareAtMentions(stripLeadingFrontmatter(readFileSync(f, "utf8")));
    }
    files["LICENSE.txt"] = readFileSync(join(root, "licenses", src.licenseFile), "utf8");
  }
  const { fields } = frontmatter(files["SKILL.md"]!);
  if (fields.name !== name) errors.push(`${name}: frontmatter name is "${fields.name}"`);
  if (!fields.description || fields.description.length > 1024) errors.push(`${name}: description missing or over 1024 characters`);
  skills[name] = { description: fields.description ?? "", appliesTo: src.appliesTo, files };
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
  ...Object.entries(SOURCES)
    .filter(([, s]) => s.kind === "own")
    .flatMap(([n]) => {
      const generatedRefSet = new Set((GENERATED_REFS[n] ?? []).map((f) => `references/${f}`));
      return Object.entries(skills[n]?.files ?? {})
        .filter(([p]) => !generatedRefSet.has(p))
        .map(([p, t]): [string, string] => [`skills/${n}/${p}`, t]);
    }),
  ...walk(join(root, "prefaces")).map((f): [string, string] => [posix(relative(root, f)), readFileSync(f, "utf8")]),
  ...walk(join(root, "docs")).filter((f) => f.endsWith(".md")).map((f): [string, string] => [posix(relative(root, f)), readFileSync(f, "utf8")]),
];
for (const [path, text] of ownText) {
  for (const span of text.matchAll(/`([^`\n]+)`/g)) {
    for (const word of span[1]!.matchAll(/(?<![\w./-])([a-z]+(?:_[a-z]+)+)(?![\w./-])/g)) {
      const w = word[1]!;
      if (/^(get|list|set|create|delete|read|edit|git|repl|generate|report|release|configure)_/.test(w) && !TOOLS.has(w)) errors.push(`${path}: names \`${w}\`, which isn't a Propello tool`);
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
const coreSkill = skills.propello?.files["SKILL.md"];
if (coreSkill) {
  const core = frontmatter(coreSkill).block;
  if (!new RegExp(`^\\s*skills-version:\\s*${escapeRegExp(VERSION)}\\s*$`, "m").test(core)) {
    errors.push(`skills/propello/SKILL.md: metadata skills-version must be ${VERSION} (VERSION)`);
  }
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

function buildThirdPartyLicenses(): string {
  const vendored = Object.entries(SOURCES).filter((e): e is [string, Extract<(typeof SOURCES)[string], { kind: "vendored" }>] => e[1].kind === "vendored");
  const lines: string[] = [
    "Third-party skills bundled in this plugin remain under their respective open-source licenses:",
    "",
  ];
  for (const [name, src] of vendored) {
    lines.push(`- skills/${name}: ${src.repo}@${src.commit} (${src.license})`);
  }

  const seenMit = new Set<string>();
  const mitNotices: string[] = [];
  let mitTerms = "";
  const apacheRepos: string[] = [];
  let apacheText = "";
  for (const [, src] of vendored) {
    const raw = readFileSync(join(root, "licenses", src.licenseFile), "utf8").trim();
    if (src.license === "MIT") {
      if (seenMit.has(src.licenseFile)) continue;
      seenMit.add(src.licenseFile);
      const copyright = raw.match(/^Copyright\s+.+$/m)?.[0];
      mitNotices.push(copyright ? `  - ${src.repo}: ${copyright}` : `  - ${src.repo}`);
      if (!mitTerms) {
        const permStart = raw.indexOf("Permission is hereby granted");
        if (permStart !== -1) mitTerms = raw.slice(permStart).trim();
      }
    } else {
      const copyright = raw.match(/^Copyright\s+.+$/m)?.[0];
      apacheRepos.push(copyright && !copyright.includes("[yyyy]") ? `  - ${src.repo}: ${copyright}` : `  - ${src.repo}`);
      if (!apacheText) {
        const end = raw.indexOf("END OF TERMS AND CONDITIONS");
        apacheText = end === -1 ? raw : raw.slice(0, end + "END OF TERMS AND CONDITIONS".length).trim();
      }
    }
  }
  if (mitTerms) {
    lines.push("", "=".repeat(72), "MIT License", ...mitNotices, "=".repeat(72), "", mitTerms);
  }
  if (apacheText) {
    lines.push("", "=".repeat(72), "Apache License, Version 2.0", ...apacheRepos, "=".repeat(72), "", apacheText);
  }
  return `${lines.join("\n")}\n`;
}

const CLAUDE_CODE_README = `# Propello for Claude Code

Connect Claude Code to [Propello](https://propello.app) to build, preview, check, publish, and roll back Astro sites and TanStack Start web apps through the hosted MCP server at \`${MCP_URL}\`.

## Install

\`\`\`
/plugin install propello --marketplace propelloapp/plugins
\`\`\`

Open \`/mcp\` and sign in to the Propello server when prompted.

## What the Propello MCP server can do

After you sign in with OAuth, Claude can call the following tools on \`${MCP_URL}\` on your behalf:

- **Inspect your account and projects (read-only):** View your account, plan usage, apps, project context, bundled skills, workspace files, screenshots, integrations, release history, and environment variable names (\`whoami\`, \`list_apps\`, \`get_app\`, \`get_context\`, \`get_skill\`, \`read_file\`, \`screenshot\`, \`list_integrations\`, \`release_status\`, \`list_env_vars\`). Environment variable values are never returned to Claude.
- **Create, edit, and delete files in a cloud sandbox:** Create new Astro sites or TanStack Start web apps (\`create_app\`), edit or overwrite workspace files (\`edit_file\`), update \`propello.json\` configuration (\`configure_app\`), and run shell commands or Node.js scripts inside the app's remote sandbox (\`exec\`, \`repl_eval\`), which can modify or delete workspace files or make outbound network requests from the sandbox (without production credentials).
- **Commit and push code:** Stage, commit, and push workspace changes to \`main\` in the app's remote Git repository (\`git_commit\`, \`git_push\`).
- **Publish and roll back live deployments:** Build, run configured checks and migrations, and **publish** your site or web app live to the public web (\`release\`), or **roll back and redeploy** a previous release live (\`rollback\`). Releases requiring owner approval pause and return a confirmation link for you to approve in the browser.
- **Set, replace, and delete environment variables and secrets:** Set preview environment variables (\`set_env_var\`), generate and **overwrite** random secrets for preview and/or production (\`generate_secret\`), and **delete** environment variables or secrets for preview, production, or both (\`delete_env_var\`). Entering custom production values is owner-only in the Propello dashboard.
- **Start previews and change preview access:** Start or restart the preview dev server, create private preview URLs with an access token, and **rotate or invalidate** preview access tokens (\`get_preview_url\`), revoking access for older preview links.
- **Send problem reports:** **Send** bug, abuse, or security reports (including description, optional URL, and optional app ID) to Propello (\`report_problem\`).

## Data & safety

Tool arguments, file edits, and commands are sent to \`${MCP_URL}\` under your authenticated Propello account. The MCP server does not initiate payments, delete apps, or remove live integrations—those actions are owner-only in the Propello web dashboard.

## Documentation & Privacy

- Docs: [propello.app/docs](https://propello.app/docs)
- Privacy policy: [propello.app/privacy](${PRIVACY_POLICY_URL})
- Source: [github.com/propelloapp/plugins](https://github.com/propelloapp/plugins)
`;

function withSkills(
  base: string,
  opts: { maxBodyBytes?: number; omitSkillLicenses?: boolean } = {},
) {
  const { maxBodyBytes = Infinity, omitSkillLicenses = false } = opts;
  for (const [name, skill] of Object.entries(skills)) {
    const dir = `${base}/skills/${name}`;
    for (const [path, contents] of Object.entries(skill.files)) {
      if (omitSkillLicenses && path === "LICENSE.txt") continue;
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

// Claude Code
const iconPath = join(root, "assets/claude-icon.png");
if (!existsSync(iconPath)) {
  console.error("missing assets/claude-icon.png");
  process.exit(1);
}
const claudeIcon = readFileSync(iconPath);
const claudeMeta = {
  ...meta,
  privacyPolicyUrl: PRIVACY_POLICY_URL,
  termsOfServiceUrl: TERMS_OF_SERVICE_URL,
  supportUrl: SUPPORT_URL,
  keywords: KEYWORDS,
};
put("plugins/claude-code/.claude-plugin/plugin.json", json(claudeMeta));
put("plugins/claude-code/.claude-plugin/icon.png", claudeIcon);
put("plugins/claude-code/.mcp.json", json({ mcpServers: { propello: { type: "http", url: MCP_URL, headers: PLUGIN_HEADER } } }));
put("plugins/claude-code/README.md", CLAUDE_CODE_README);
put("plugins/claude-code/THIRD-PARTY-LICENSES.txt", buildThirdPartyLicenses());
withSkills("plugins/claude-code", { omitSkillLicenses: true });

// The public directory uses an endpoint with a restricted tool set and a matching skill.
// Point the repo's root marketplace manifest here so repo-URL directory submissions pick up the scoped plugin.
const directory = "plugins/claude-directory";
const directoryDescription =
  "Create and edit Propello sites and web apps, manage and rotate preview access links, push Git commits, and publish releases live through the Propello MCP server.";
put(".claude-plugin/marketplace.json", json({ name: "propello", description: directoryDescription, owner: { name: "Propello", url: "https://propello.app" }, plugins: [{ name: "propello", source: `./${directory}`, description: directoryDescription, version: VERSION }] }));
put(`${directory}/.claude-plugin/plugin.json`, json({ ...claudeMeta, description: directoryDescription }));
put(`${directory}/.claude-plugin/icon.png`, claudeIcon);
put(`${directory}/.mcp.json`, json({ mcpServers: { propello: { type: "http", url: CLAUDE_DIRECTORY_MCP_URL } } }));
put(`${directory}/skills/propello/SKILL.md`, readFileSync(join(root, "scripts/claude-directory-skill.md"), "utf8"));
put(`${directory}/README.md`, `# Propello for the Claude directory

${directoryDescription}

## Install

\`\`\`
/plugin install propello --marketplace propelloapp/plugins
\`\`\`

After installing the plugin, sign in to your Propello account with OAuth when Claude prompts you. Ask Claude to list your projects, create an Astro site or TanStack Start web app, edit project files, open a preview, or publish a release.

## What the Propello MCP server can do

This plugin connects to the scoped MCP server at \`${CLAUDE_DIRECTORY_MCP_URL}\`. After you sign in, Claude can use its tools to:

- **Inspect your account and projects (read-only):** View your signed-in account, list projects, inspect project context, read workspace files, view configured integrations, and check release status (\`whoami\`, \`list_apps\`, \`get_app\`, \`get_context\`, \`read_file\`, \`list_integrations\`, \`release_status\`).
- **Create and edit projects:** Create new Astro sites or TanStack Start web apps (\`create_app\`) and create, edit, or overwrite text files in your project's remote Propello workspace (\`edit_file\`).
- **Manage and change preview access:** Start or restart the preview dev server, return a private preview URL with an access token, and **rotate or invalidate** preview access tokens (\`get_preview_url\`), revoking access for older preview links.
- **Commit and push code:** Stage, commit, and push workspace changes to \`main\` in your project's remote Git repository (\`git_commit\`, \`git_push\`).
- **Publish live releases:** Start a release that builds and **publishes** your site or web app live to the public web (\`release\`). When a release requires owner approval, Propello pauses and returns a confirmation link for you to review and approve in the browser.

## Data & scope

Tool inputs and file edits are sent to \`${CLAUDE_DIRECTORY_MCP_URL}\` under your authenticated Propello account. This scoped server does not delete apps or environment variables, run shell commands, send external messages or reports, or initiate payments.

[Documentation](${meta.homepage}) · [Support](${SUPPORT_URL}) · [Privacy policy](${PRIVACY_POLICY_URL}) · [Terms of service](${TERMS_OF_SERVICE_URL})
`);

let claudeTextBytes = existsSync(join(root, "LICENSE")) ? readFileSync(join(root, "LICENSE")).byteLength : 0;
for (const [path, content] of out) {
  if (!path.startsWith("plugins/claude-code/")) continue;
  if (/\.(png|jpe?g|gif|webp|ico)$/i.test(path)) continue;
  claudeTextBytes += Buffer.isBuffer(content) ? content.byteLength : Buffer.byteLength(content, "utf8");
}
if (claudeTextBytes > CLAUDE_CODE_MAX_TEXT_BYTES) {
  console.error(`plugins/claude-code non-image files (+ LICENSE) are ${(claudeTextBytes / 1024).toFixed(1)} KiB (limit ${CLAUDE_CODE_MAX_TEXT_BYTES / 1024} KiB)`);
  process.exit(1);
}

// Codex
put("plugins/codex/.codex-plugin/plugin.json", json({ ...meta, skills: "./skills/", mcpServers: "./.mcp.json" }));
put("plugins/codex/.mcp.json", json({ mcpServers: { propello: { url: MCP_URL, http_headers: PLUGIN_HEADER } } }));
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
  "Build Astro sites and TanStack Start web apps in Antigravity. Preview your changes, publish releases, and roll back deployments with Propello.";
put("plugins/antigravity/plugin.json", json({
  $schema: "https://antigravity.google/schemas/v1/plugin.json",
  ...meta,
  displayName: "Propello",
  description: antigravityDescription,
  logo: "assets/logo.png",
  suggestedPrompts: [
    "Check which Propello account I'm connected to and list my projects.",
    "Create an Astro site on Propello and open a preview so I can review it.",
    "Show me the latest release status for a Propello project.",
  ],
  keywords: KEYWORDS,
}));
put("plugins/antigravity/assets/logo.png", readFileSync(join(root, "assets/antigravity-logo.png")));
put("plugins/antigravity/LICENSE", readFileSync(join(root, "LICENSE")));
put("plugins/antigravity/README.md", `# Propello

${antigravityDescription}

## Connect your account

Install Propello from the Antigravity Marketplace or run \`agy plugin install ./plugins/antigravity\` from a checkout of the Propello plugins repository. In the Antigravity app, open **Customizations → Installed** and select Propello. In the CLI, open \`/plugin\`. Follow the sign-in prompt to authorize access to your Propello account, then ask Antigravity which account is connected.

## What you can do

- List your projects or create an Astro site or a TanStack Start web app.
- Read and edit project files, run commands in the Propello sandbox, and review changes through a private preview link.
- Run release checks, publish a deployment, or roll back to an earlier release. When a release requires owner approval, Propello provides a browser confirmation link.

The plugin bundles Propello workflows and skills for accessibility, performance, and SEO. Tool requests and project data are sent to the hosted Propello MCP server at \`${MCP_URL}\` under your authenticated account.

[Documentation](${meta.homepage}) · [Support](${SUPPORT_URL}) · [Privacy policy](${PRIVACY_POLICY_URL}) · [Terms of service](${TERMS_OF_SERVICE_URL})
`);
put("plugins/antigravity/mcp_config.json", json({ mcpServers: { propello: { url: MCP_URL, headers: PLUGIN_HEADER } } }));
put("plugins/antigravity/rules/propello.md", `---\ntrigger: model_decision\ndescription: Work on a Propello site or web app through the Propello MCP server.\n---\n\n# Propello\n\n${readFileSync(join(root, "instructions.md"), "utf8").trim()}\n`);
withSkills("plugins/antigravity", { maxBodyBytes: ANTIGRAVITY_SKILL_BODY_LIMIT });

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
    if (!check) rmSync(f);
  }
}

if (check && stale.length) { console.error(`out of date (run \`node scripts/sync.ts\`):\n  ${stale.slice(0, 20).join("\n  ")}${stale.length > 20 ? `\n  … ${stale.length - 20} more` : ""}`); process.exit(1); }
const count = Object.keys(skills).length;
console.log(`${count} skills, v${VERSION}: ${stale.length ? `wrote ${stale.length} files` : "up to date"}`);
