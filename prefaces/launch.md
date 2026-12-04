> - The product marketing context this skill asks for is the brief in `src/data/brand.ts`; there is no
>   `.agents/product-marketing.md`.
> - `exec "propello check --experts marketer"` checks the site's side of a launch: social images, analytics, favicon
>   and manifest, a 404 page, a real contact address, a privacy page when the site collects anything, and links to the
>   owner's profiles (`social` in `src/data/site.ts`).
> - Analytics: Cloudflare Web Analytics. The owner makes the token in their own Cloudflare account; walk them
>   through it, never ask for a password.
> - Going live is a release (`propello-release`). Launch channels (Product Hunt, email, social) are the owner's:
>   write a short plan and drafts they can post; don't create accounts or post anything.
