> - Design for the brief in `src/data/brand.ts` (on a site) or what the owner described. For Propello work, do one
>   visual review after the edits, including the critique below. Capture affected pages at 390 and 1440 wide when layout changes across viewport
>   sizes. Reuse suitable designer check screenshots and share them when they help the owner review the change.
> - On a site, the look starts in the tokens in `src/styles/global.css` (colors, type, radius, used through
>   Tailwind); change them first, then `src/layouts/` and `src/components/`. Keep `theme-color` and the web manifest in
>   step with them. A web app uses shadcn/ui components in `src/components/ui/` and `src/styles.css`.
> - Self-host fonts (two or three weights) rather than linking a font service. On a site, use the framework's optimized
>   `<Image>` component (sized). Don't hotlink images or use stock photos the owner hasn't approved.
> - `exec "propello check --experts designer"` screenshots key pages and checks contrast, overflow on a phone, layout
>   shift and fonts; see a check's shot with `screenshot { appId, shot }`.
