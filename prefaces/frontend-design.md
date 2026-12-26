> - Design for the brief in `src/data/brand.ts` (on a site) or what the owner described. The full design
>   pass below is for new UI or a redesign. For a small change to an existing design, match what is there.
> - Do the visual review and critique once, when the work is ready to hand over, not after each edit: `screenshot` the
>   affected pages at 390 and 1440 wide, or reuse the designer check's screenshots.
> - On a site, the look starts in the tokens in `src/styles/global.css` (colors, type, radius, used through
>   Tailwind); change them first, then `src/layouts/` and `src/components/`. Keep `theme-color` and the web manifest in
>   step with them. A web app uses shadcn/ui components in `src/components/ui/` and `src/styles.css`.
> - Self-host fonts (two or three weights) rather than linking a font service. On a site, use the framework's optimized
>   `<Image>` component (sized). Don't hotlink images or use stock photos the owner hasn't approved.
> - `exec "propello check --experts designer"` screenshots key pages and checks contrast, overflow on a phone, layout
>   shift and fonts; see a check's shot with `screenshot { appId, shot }`.
