> - This skill is written for the Chrome DevTools MCP server, which isn't available here: don't add it or run
>   `npx chrome-devtools-mcp`. Start from `exec "propello check --experts performance"`: Lighthouse on a phone (slow 4G)
>   on key pages, image weight and formats, images without a size, JavaScript and page weight. For a closer look use
>   `agent-browser` (installed).
> - Propello handles serving the app (compression, caching, and edge response are managed by the platform). What the app controls:
>   images, fonts, and JavaScript (on a site, islands: prefer `client:visible`/`client:idle` or none).
> - A page that scores 90+ on a phone is fast: say so and stop.
> - Don't post GitHub issues or feedback to upstream skill repositories.
