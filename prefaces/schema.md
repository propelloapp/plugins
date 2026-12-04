> - Write JSON-LD as a `<script type="application/ld+json">` in the page or layout head, from the facts in
>   `src/data/brand.ts` and `src/data/site.ts`. Keep it true to what the page shows, and escape `<`
>   (`JSON.stringify(data).replaceAll("<", "\\u003c")`) to prevent `</script>` breakout.
> - `exec "propello check --experts geo"` validates it on every page (`geo/jsonld-*`); run it again after a change.
