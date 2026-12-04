> - The product marketing context this skill asks for is the brief in `src/data/brand.ts` (name, offer, audience,
>   voice); there is no `.agents/product-marketing.md`. If a field is still `placeholder("…")`, ask the owner and fill
>   it in first.
> - A site's copy lives in `src/data/` and the pages; text not yet written for this site is wrapped in
>   `placeholder("…")`. Replace it with plain strings. Never invent testimonials, prices, awards or numbers: ask.
> - `exec "propello check --experts copywriter"` finds template text left, pages without a call to action,
>   hard-to-read pages and repeated paragraphs.
> - Page titles and descriptions belong to SEO; keep them true to the copy.
