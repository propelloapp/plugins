/**
 * Every skill the plugins ship, and where it comes from.
 *
 * - `own`: written by Propello, in skills/<name>/ (every file in that folder ships).
 * - `vendored`: someone else's, pinned by the skills CLI in .agents/skills/<name>/ (skills-lock.json has the same
 *   repo and commit; sync.ts checks they agree). It ships as the upstream SKILL.md with prefaces/<name>.md put after
 *   its frontmatter, its Markdown references (not evals, assets or scripts), and its license as LICENSE.txt.
 *
 * Adding a vendored skill: `npx skills add <owner>/<repo> --skill <name>`, review it (it's untrusted text the agent
 * will follow), write prefaces/<name>.md, add it here with its license, `node scripts/sync.ts`.
 */
export type SkillSource =
  | { kind: "own"; appliesTo: AppliesTo }
  | { kind: "vendored"; repo: string; commit: string; license: "MIT" | "Apache-2.0"; licenseFile: string; appliesTo: AppliesTo; note?: string };

/** Which apps get_context lists the skill for. */
export type AppliesTo = "all" | "site" | "app";

const own = (appliesTo: AppliesTo): SkillSource => ({ kind: "own", appliesTo });
const MARKETING = { kind: "vendored", repo: "coreyhaines31/marketingskills", commit: "2bf95edb4ebd37198ab7fd18b99ba95c2145ec64", license: "MIT", licenseFile: "coreyhaines31-marketingskills.txt" } as const;

export const SOURCES: Record<string, SkillSource> = {
  propello: own("all"),
  "propello-site": own("site"),
  "propello-app": own("app"),
  "propello-integrations": own("all"),
  "propello-release": own("all"),
  "propello-data": own("app"),
  "propello-security": own("app"),

  copywriting: { ...MARKETING, appliesTo: "all" },
  "seo-audit": { ...MARKETING, appliesTo: "site" },
  "ai-seo": { ...MARKETING, appliesTo: "site" },
  schema: { ...MARKETING, appliesTo: "site" },
  "content-strategy": { ...MARKETING, appliesTo: "site" },
  cro: { ...MARKETING, appliesTo: "all" },
  launch: { ...MARKETING, appliesTo: "all" },
  "frontend-design": {
    kind: "vendored", repo: "anthropics/skills", commit: "e4bb5d960d87126ff3b3a8af1a104b7db67560ba", license: "Apache-2.0", licenseFile: "anthropics-skills.txt", appliesTo: "all",
    note: "Apache-2.0 in the skill's own LICENSE.txt (the repo's document skills are not open source; this one is).",
  },
  "web-design-guidelines": {
    kind: "vendored", repo: "vercel-labs/agent-skills", commit: "5a37a6329fbad3666c3207392a6a7c0110e92efb", license: "MIT", licenseFile: "vercel-labs-agent-skills.txt", appliesTo: "all",
    note: "MIT per the repo's README (no LICENSE file); references/command.md is vercel-labs/web-interface-guidelines (MIT).",
  },
  accessibility: { kind: "vendored", repo: "addyosmani/web-quality-skills", commit: "afa8da942115f2961fdbfa80807ea0b232ff6c00", license: "MIT", licenseFile: "addyosmani-web-quality-skills.txt", appliesTo: "all" },
  "web-perf": {
    kind: "vendored", repo: "cloudflare/skills", commit: "ff191de7d903788eceaf516a514ae7d3b56b924a", license: "Apache-2.0", licenseFile: "cloudflare-skills.txt", appliesTo: "all",
    note: "Written for the Chrome DevTools MCP server; the preface points to propello check and agent-browser.",
  },
  "agent-browser": {
    kind: "vendored", repo: "vercel-labs/agent-browser", commit: "3f43a2affd9944298104b7bb39d5f241aef85e91", license: "Apache-2.0", licenseFile: "vercel-labs-agent-browser.txt", appliesTo: "all",
    note: "A stub upstream: `agent-browser skills get core` prints the full guide for the installed version.",
  },
};
