---
name: ai-seo
description: "When the user wants to get cited and recommended in AI answers (ChatGPT, Perplexity, AI Overviews), or asks why AI cites a competitor, which content gets cited, or whether llms.txt or a page format is worth it: AEO, GEO, AI visibility, agent-readable sites. For technical and on-page SEO, see seo-audit. For structured data, see schema."
metadata:
  version: 2.12.7
---

> **On Propello:** Remote sandbox—use `read_file`/`edit_file`, `exec`, and `screenshot` (see `propello`). Don't install upstream tools unless noted below.
>
> - Start from `exec "propello check --experts geo"`: JSON-LD, AI crawler rules in robots.txt, llms.txt, Markdown copies
>   of pages, and whether the home page says plainly what the site offers (`offer` in `src/data/brand.ts`).
> - The sample site builds a sitemap, robots.txt, and home-page Organization JSON-LD, not llms.txt, Markdown copies, or
>   page-specific JSON-LD: add them as Astro routes and components in the site's own code when this skill calls for them.
> - Keep robots.txt open to AI search crawlers (OAI-SearchBot, Claude-SearchBot, PerplexityBot). Whether to allow AI
>   training crawlers (GPTBot, ClaudeBot, Google-Extended) is the owner's choice: ask in plain words.
> - Citation tracking, reviews, listings and off-site work need the owner's accounts: suggest them. Don't run the
>   third-party checkers this skill names from the sandbox.

Read [the full skill guide](full-guide.md) in this installed skill directory before applying this skill.
