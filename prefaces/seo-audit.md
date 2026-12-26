> - Start from `exec "propello check --experts seo"`, not from scratch: titles, descriptions, canonicals, the
>   sitemap, headings, broken links, alt text, Lighthouse SEO. Each finding has an id, a page and how to fix it.
> - Fix SEO in each page's `title`/`description` (passed to the layout), its headings and its copy; the layout writes
>   the meta tags.
> - Preview builds are `noindex` on purpose (the checks build as the live site would). Don't "fix" it.
> - Search Console, rankings, backlinks and field Core Web Vitals need the owner's access: suggest them.
> - Tell the owner what changed and why it helps, without jargon.
> - Where the text asks for `.agents/product-marketing.md`, use the brief in `src/data/brand.ts` (on a site) or what the
>   owner told you.
> - Lighthouse is already part of `propello check`: don't `npx lighthouse`. Ignore pointers to skills that aren't
>   installed (link-building, marketing-loops, programmatic-seo, site-architecture).
