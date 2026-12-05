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
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { SOURCES } from "./sources.ts";
import { INTEGRATIONS, PRIMITIVES, TOOLS } from "./tools.ts";

const root = join(import.meta.dirname, "..");
const check = process.argv.includes("--check");
const VERSION = readFileSync(join(root, "VERSION"), "utf8").trim();
const MCP_URL = "https://app.propello.app/mcp";
const PLUGIN_HEADER = { "X-Propello-Plugin": VERSION };
const DESCRIPTION =
  "Build, preview, publish, and roll back Propello sites and web apps via the Propello MCP server: edit files, run sandbox commands, set or delete env vars and secrets, rotate preview access links, and send problem reports.";
const ANTIGRAVITY_SKILL_BODY_LIMIT = 24_000;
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
  ["scripts/claude-directory-skill.md", readFileSync(join(root, "scripts/claude-directory-skill.md"), "utf8")],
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

// Claude Code, Claude chat, Cowork, and the public Claude directory install the same plugin backed by the unified MCP server.
const claude = "plugins/claude-directory";
const claudeMeta = {
  ...meta,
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
put(`${claude}/README.md`, `# Propello for Claude

${claudeMeta.description}

## Install

In a Claude Code session, run:

\`\`\`
/plugin marketplace add propelloapp/plugins
/plugin install propello@propello
\`\`\`

Open \`/mcp\` in Claude Code to sign in to Propello.

In Claude chat or Cowork, install Propello from the directory (or open **Customize → Plugins → Add → Add marketplace** and add \`propelloapp/plugins\`), then connect Propello under **Connectors** on the plugin's page. After signing in, ask Claude to check which Propello account is connected.

## What the Propello MCP server can do

This plugin connects to the hosted Propello MCP server at \`${MCP_URL}\`. After you sign in with OAuth, Claude can use its tools to:

- **Inspect your account and projects (read-only):** View your signed-in account, list projects, inspect project context, read workspace files, load Propello how-to skills, view configured integrations, list environment variable names (never values), and check release status (\`whoami\`, \`list_apps\`, \`get_app\`, \`get_context\`, \`read_file\`, \`get_skill\`, \`list_integrations\`, \`list_env_vars\`, \`release_status\`).
- **Create, edit, and run commands in a remote sandbox:** Create new Astro sites or TanStack Start web apps (\`create_app\`), create or edit text files (\`edit_file\`), restore a recent edit (\`undo_file_edit\`), update \`propello.json\` (\`configure_app\`), and run shell commands or stateful Node.js scripts inside the app's isolated cloud sandbox without production credentials (\`exec\`, \`repl_eval\`).
- **Preview and visually verify changes:** Open private preview URLs (\`get_preview_url\`), capture preview screenshots (\`screenshot\`), restart the dev server (\`restart_preview\`), and invalidate older preview links (\`rotate_preview_token\`).
- **Manage environment variables and secrets:** Set preview environment variables (\`set_env_var\`), generate random secrets without exposing values in chat (\`generate_secret\`), and delete environment variables for an explicit target (\`delete_env_var\`). Custom production secrets are owner-only in the Propello dashboard.
- **Commit and push code:** Stage, commit, and push workspace changes to \`main\` in your project's remote Git repository (\`git_commit\`, \`git_push\`).
- **Publish and roll back live releases:** Start a release that builds, checks, and **publishes** your site or web app live to the public web (\`release\`), or **roll back** to a previous release (\`rollback\`). Releases requiring owner approval pause and return a confirmation link for you to review and approve in the browser.
- **Send problem reports:** Submit bug, abuse, or security reports to Propello (\`report_problem\`).

## Data & scope

Tool arguments, file edits, and sandbox commands are sent to \`${MCP_URL}\` under your authenticated Propello account. The MCP server does not initiate payments, delete apps, remove live integrations, or accept custom production credentials—those actions remain owner-only in the Propello web dashboard.

[Documentation](${meta.homepage}) · [Support](${SUPPORT_URL}) · [Privacy policy](${PRIVACY_POLICY_URL}) · [Terms of service](${TERMS_OF_SERVICE_URL})
`);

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
      "Build, preview, check, publish, and roll back Astro sites and TanStack Start web apps hosted on Cloudflare through your connected Propello account. Edit files in a remote cloud sandbox, run commands and checks, open private preview links, push Git commits, manage preview environment variables, and publish releases live.",
    developerName: "Propello",
    category: "Developer Tools",
    capabilities: [
      "Create and edit Astro sites and TanStack Start web apps",
      "Preview changes with private access links and screenshots",
      "Run sandbox checks, tests, and Git commits",
      "Publish and roll back live Cloudflare deployments",
    ],
    websiteURL: "https://propello.app",
    supportURL: SUPPORT_URL,
    privacyPolicyURL: PRIVACY_POLICY_URL,
    termsOfServiceURL: TERMS_OF_SERVICE_URL,
    defaultPrompt: [
      "Check which Propello account I'm connected to and list my projects.",
      "Create an Astro site on Propello and open a preview so I can review it.",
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
              description: "Check the connected Propello account, build-time usage, and list of projects.",
              prompt: "Check which Propello account I'm connected to and list my projects.",
              tools_triggered: "whoami, list_apps",
              expected_behavior: "Returns the signed-in account details, build-time quota, and the list of Propello sites and web apps with their IDs, kinds, and states.",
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
              description: "General Astro or web-development questions without referencing a Propello project should not invoke Propello tools.",
              prompt: "Explain the difference between Astro content collections and standard Markdown pages, with a small example.",
            },
          ],
        },
        commerce: false,
        commerce_description: "This plugin does not sell products or process payments. Account billing and domain purchases happen only in the Propello web dashboard.",
      },
      publication: {
        release_notes: "Initial Propello plugin release with remote sandbox editing, previews, environment management, Git commits, and Cloudflare releases.",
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
withSkills("plugins/antigravity", ANTIGRAVITY_SKILL_BODY_LIMIT);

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
