> - Start from `exec "propello check --experts accessibility"`: axe-core on every page in a real browser, the first
>   keyboard focus stops, link text and the page language, each finding with the page and a selector. Lighthouse
>   and axe-core are already installed for it: don't `npx lighthouse` or add `@axe-core/cli`.
> - Fix shared things once: colors and focus styles in the design tokens (`src/styles/global.css` on a site), the
>   header, footer and layout components. Contrast findings come from the designer expert (`--experts designer`).
> - Check by keyboard with `agent-browser` (see its skill) and look with `screenshot` at 390 and 1440 wide.
> - The Chrome DevTools MCP tools named below (`lighthouse_audit`, `take_snapshot`) aren't available. Use the check above,
>   `agent-browser snapshot`, and `screenshot` instead.
