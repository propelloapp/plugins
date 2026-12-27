# Move your website or app

You can move an existing website or web app to Propello while your current host stays online. Your assistant rebuilds, compares, and tests everything in a private preview, and your domain switches last. Use the [migration cost calculator](/migration-cost-calculator) to estimate your recurring costs first.

## What you can move

| What you have | How to move it |
| --- | --- |
| **A website** (marketing site, blog, portfolio, landing pages) | Share your live URL or public GitHub repository with your assistant. It inventories every page, asset, form, and embed, ports them to Propello, and keeps your URLs or sets up permanent redirects where it can. |
| **A web app with your own database** (e.g. Supabase or Postgres) | Share your public repository. Your assistant ports your pages, routes, and server code while keeping your [existing database](/docs/integrations#connect-your-own-accounts). |
| **A web app starting fresh on Propello** | Share your public repository. Your assistant recreates your pages, routes, and database schema on Propello’s built-in database and sign-in. Moving live production rows or user password hashes is not automated—plan ahead if existing users will need to sign in again or reset passwords. |

**Web apps need readable source code.** A live URL shows only what runs in the browser, not your server code, database schema, or access rules. If your repository is private, your assistant can work from a copy on your computer if it can read local files. Otherwise it has to rebuild the server side from your description, and it will ask you first.

Moving from Lovable? See the [Lovable migration guide](/docs/migrate/lovable) for export notes.

## 1. Ask your assistant to start the move

Start a conversation with your [connected assistant](/docs/connect) and paste a prompt like this (replace the link with yours):

```text
Move my website at https://example.com to Propello. Confirm ownership with me, inventory every page, image, form, and service, and ask me about scope, URLs, and design before building a private preview.
```

For a public repository, share its GitHub URL instead. Never share passwords, live API keys, or GitHub tokens in chat. If a website’s repository is private, start from the live URL.

Your assistant saves progress in `MIGRATION.md` in your project so you can pause and pick up in a new chat at any point.

## 2. Confirm scope, URLs, and services

Before writing pages, your assistant will check in with you on:

- **Scope & design:** Which pages or routes to move or drop, and whether to keep the current design (recommended first) or redesign.
- **Web addresses:** Whether to keep the exact same URLs (recommended so links and search rankings stay intact), change URLs with permanent (`301`) redirects, or drop unvisited pages. Your assistant will tell you about old links that can’t be redirected on static websites, such as addresses that differ only after a `?`.
- **Domain:** Whether your address uses `www`, and who runs your domain registration, DNS, and email.
- **Brand & services:** Your business details, colors, fonts, and how each form, newsletter list, analytics tag, auth provider, or database should be connected.

## 3. Review in a private preview

Your assistant downloads your images and assets into the new project (never hotlinking to your old host), checks every URL, compares text and styles against the old site, and runs Propello’s pre-launch checks.

- Add **test credentials** only for preview on your project’s **Secrets & keys** page in [Propello](https://app.propello.app).
- Open the old and new pages side by side yourself. You’re the best judge of whether the design matches.
- Test pages, mobile layout, forms, and sign-in in the private preview link before touching your live domain.

## 4. Launch and switch your domain last

When the preview looks right:

1. Choose **Launch** or **Launch Pro**, pick a `*.propello.space` address on your project page, and add any **live credentials** on the **Secrets & keys** page.
2. Launch the project on Propello while your old host still serves your custom domain.
3. Pick a quiet time for the DNS change. Some visitors may see a security warning until the HTTPS certificate is issued. Lower your DNS TTL beforehand and keep a copy of the old records so you can switch back quickly.
4. Ask your assistant to [connect your custom domain](/docs/build/domains) only when you’re ready to update DNS. Leave your email records (`MX`, `SPF`, `DKIM`, `DMARC`) untouched, and update any OAuth callback or webhook URLs to your custom domain.
5. Once your domain is active, ask your assistant to confirm that a new release is live with your custom domain in canonical links and `sitemap.xml`.
6. Verify your live pages and redirects over HTTPS, then submit your sitemap in Google Search Console.
7. Keep your old host running for about two weeks. Before you cancel, check whether it also holds your domain registration, DNS, or email. Move those first or keep that part of the account, or your new site and email could stop working.

[Move from Lovable](/docs/migrate/lovable) · [Migration cost calculator](/migration-cost-calculator)
