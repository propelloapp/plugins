---
name: propello-site
description: "Build a Propello site from the brief to a finished, findable site. Use when the app's kind is \"site\", or when working on its copy, design, pages, blog, SEO or GEO."
metadata:
  author: Propello
---

# A site on Propello

A site starts as a copy of Propello's site starter: a coming-soon page with the owner's brief, with no Propello SDK
code in it. Read the app's `AGENTS.md` (from `get_context`) for its framework, scripts, and file layout. Read
`propello` first.

## Order of work

1. **The brief.** `src/data/brand.ts` holds who the site is for and how it should sound (`name`, `offer`, `audience`,
   `voice`, `email`). Anything still `placeholder("…")` there is the template's text: ask the owner in plain words and
   fill it in before writing copy. `get_context`'s `todo` lists what's left.
2. **The copy.** Pages read their words from `src/data/` (one place per site). Write for `audience`, in `voice`. Never
   invent testimonials, prices, awards or numbers. Load `copywriting`.
3. **The look.** The tokens in `src/styles/global.css` (colors, type, radius) drive every page through Tailwind;
   change them before touching pages. Shared pieces are in `src/layouts/` and `src/components/`. Load
   `frontend-design`. Review visible changes in the final verification pass from `propello`.
4. **Pages and content.** New pages go in `src/pages/`. A blog or portfolio uses content collections
   (`src/content/<name>/`, schema in `src/content.config.ts`); MDX and RSS are installed.
5. **Findable.** Each page passes `title` and `description` to the layout. Sitemap, `robots.txt`, and home-page
   Organization JSON-LD are built in; add page-specific JSON-LD, `llms.txt`, and Markdown copies when the checks ask.
   Load `seo-audit`, `ai-seo` and `schema`.
6. **Check.** For a new site or full audit, `exec "propello check"` builds the site and runs every site expert.
   For a targeted change, select the experts that cover it, for example `--experts seo,geo`. Reuse designer
   screenshots when they cover the affected pages and viewport sizes.

## Forms and data

A site is static until it needs more. A contact form or signup list needs a SQLite database (and usually Turnstile and a
rate limit): see `propello-integrations`. Until then, an email link is enough.

## Going live

A site releases like a web app: `propello-release`. Preview builds are `noindex` on purpose; don't "fix" that.
