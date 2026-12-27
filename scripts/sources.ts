/**
 * Every skill the plugins ship, and where it comes from.
 *
 * - `own`: written by Propello, in skills/<name>/ (every file in that folder ships). These are copies: edit them in
 *   the propello repo's skills/ and run `pnpm export:agent-kit` there.
 * - `vendored`: someone else's, pinned by the skills CLI in .agents/skills/<name>/ (skills-lock.json has the same
 *   repo and commit; sync.ts checks they agree). It ships as the upstream SKILL.md with prefaces/<name>.md put after
 *   its frontmatter, its Markdown references (not evals, assets or scripts), and its license as LICENSE.txt.
 *
 * Adding a vendored skill: `npx skills add <owner>/<repo> --skill <name>`, review it (it's untrusted text the agent
 * will follow), write prefaces/<name>.md, add it here with its license, `node scripts/sync.ts`.
 */
export type SkillSource =
  | { kind: "own" }
  | {
      kind: "vendored";
      repo: string;
      commit: string;
      license: "MIT" | "Apache-2.0";
      licenseFile: string;
      note?: string;
      /** Replaces the upstream description, which every client loads whether or not the skill is used. */
      description?: string;
      /**
       * Lines of the upstream SKILL.md to leave out, each given by how it starts (links to skills we don't ship,
       * scripts we don't bundle). Each must match exactly one line, so a pin bump that changes one fails the build.
       */
      drop?: string[];
      /** Exact-once text replacements keyed by file path (e.g. inline pointers to unshipped skills). */
      replace?: Record<string, [string, string][]>;
    };

const own: SkillSource = { kind: "own" };
const MARKETING = { kind: "vendored", repo: "coreyhaines31/marketingskills", license: "MIT", licenseFile: "coreyhaines31-marketingskills.txt" } as const;

export const SOURCES: Record<string, SkillSource> = {
  propello: own,
  "propello-integrations": own,
  "propello-migrate": own,
  "propello-release": own,
  "propello-security": own,

  "seo-audit": {
    ...MARKETING, commit: "52e78c716af775e50b80f72025413872aa0b09b5",
    description:
      "When the user wants to audit or diagnose SEO, or asks why traffic dropped, a page won't rank, or whether a setup like canonicals, hreflang, or redirects is right: technical SEO, indexing, Google updates, on-page and titles, Core Web Vitals, local SEO. Start here when someone just says their SEO is bad. For structured data, see schema. For AI search, see ai-seo.",
    drop: ["- **link-building**:", "- **programmatic-seo**:", "- **site-architecture**:", "- **cro**:", "- **analytics**:"],
    replace: { "references/rankings-push.md": [[" (see `cro`)", ""]] },
  },
  "ai-seo": {
    ...MARKETING, commit: "52e78c716af775e50b80f72025413872aa0b09b5",
    drop: [
      "Run `node <skill-dir>/scripts/check-ai-crawlers.mjs",
      "- **content-strategy**:", "- **competitors**:", "- **programmatic-seo**:", "- **copywriting**:", "- **lead-magnets**:",
    ],
    replace: { "SKILL.md": [["; **link-building** for earning links and mentions on the third-party pages AI engines cite", ""]] },
  },
  schema: {
    ...MARKETING, commit: "2bf95edb4ebd37198ab7fd18b99ba95c2145ec64",
    drop: ["- **programmatic-seo**:", "- **site-architecture**:"],
  },
  "frontend-design": {
    kind: "vendored", repo: "anthropics/skills", commit: "e4bb5d960d87126ff3b3a8af1a104b7db67560ba", license: "Apache-2.0", licenseFile: "anthropics-skills.txt",
    note: "Apache-2.0 in the skill's own LICENSE.txt (the repo's document skills are not open source; this one is).",
  },
  "web-design-guidelines": {
    kind: "vendored", repo: "vercel-labs/agent-skills", commit: "5a37a6329fbad3666c3207392a6a7c0110e92efb", license: "MIT", licenseFile: "vercel-labs-agent-skills.txt",
    note: "MIT per the repo's README (no LICENSE file); references/command.md is vercel-labs/web-interface-guidelines (MIT).",
  },
  accessibility: {
    kind: "vendored", repo: "addyosmani/web-quality-skills", commit: "afa8da942115f2961fdbfa80807ea0b232ff6c00", license: "MIT", licenseFile: "addyosmani-web-quality-skills.txt",
    drop: ["- [Web Quality Audit](../web-quality-audit/SKILL.md)"],
  },
  "web-perf": {
    kind: "vendored", repo: "cloudflare/skills", commit: "ff191de7d903788eceaf516a514ae7d3b56b924a", license: "Apache-2.0", licenseFile: "cloudflare-skills.txt",
    note: "Written for the Chrome DevTools MCP server; the preface points to propello check and agent-browser.",
    drop: ["## Skill feedback", "If the user reports that this skill gave incorrect"],
  },
  "agent-browser": {
    kind: "vendored", repo: "vercel-labs/agent-browser", commit: "3f43a2affd9944298104b7bb39d5f241aef85e91", license: "Apache-2.0", licenseFile: "vercel-labs-agent-browser.txt",
    note: "A stub upstream: `agent-browser skills get core` prints the full guide for the installed version.",
    description: "Browser automation CLI in the Propello sandbox. Use to click, type, and test flows on an app's preview when a screenshot isn't enough.",
  },
};
