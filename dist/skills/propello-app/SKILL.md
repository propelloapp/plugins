---
name: propello-app
description: "Build features in a Propello web app (TanStack Start on Cloudflare Workers with D1 and Better Auth). Use when the app's kind is \"app\": routes, server functions, sign-in, the database schema."
metadata:
  author: Propello
---

# A web app on Propello

A web app starts as a copy of Propello's TanStack Start sample: email-and-password sign-in (Better Auth), a D1
database through Drizzle, and a notes example to replace. It's a standard Cloudflare app (`cloudflare.config.ts`,
`cf dev`, `cf build`) with no Propello code in it; the app's AGENTS.md describes its files. Read `propello` first.

## Where things go

- Pages: `src/routes/` (file routes). Signed-in pages under `src/routes/_app/`, guarded by the `_app` layout.
- Server code: server functions (`createServerFn`) in `src/lib/`, next to the database. They run in the Worker.
- Data: `src/db/schema.ts`; migrations in `migrations/`, generated with `exec "pnpm db:generate"`.
- Sign-in: `src/lib/auth.server.ts` (Better Auth config) and `src/lib/auth.ts` (helpers for server functions).

## The rules that cost the most

1. **Every server function that touches someone's data checks the session first.** The page guard only protects the
   page; anyone can call a server function by URL. Start with the app's guard (`await currentUserId()` in the sample),
   then filter by that user. See `propello-security`.
2. **Secrets are read on the server only**, from `env` (`cloudflare:workers`), never in a component.
3. **Migrations only move forward, expand then contract.** See `propello-data` before changing the schema.
4. **Don't build sign-in, sessions or password storage yourself.** Extend Better Auth (its plugins add OAuth,
   magic links, organizations); third-party accounts (Google, GitHub, Resend) are the owner's: walk them through
   setup, never take their secrets in chat.
5. **New platform resources go through propello.json** (`propello-integrations`), not by hand in Cloudflare.
6. **Preview origin & sign-in:** Test sign-in, cookies, and redirects through the private link from `get_preview_url`, and use its origin (`new URL(preview.url).origin`, never `?pt=`) for absolute URLs and OAuth callbacks. For an older app whose dev server still sees a sandbox localhost URL, add a development-only Worker entrypoint (`src/server.ts`) that restores the request URL from `x-propello-preview-origin` before auth and routing, restores `Origin` only when `x-propello-original-origin` equals that preview origin, and deletes both headers before passing the request on. Trust those headers only in dev behind Propello's authenticated preview proxy.

## Checking

Use the verification pass in `propello`. Typecheck or test the affected code and exercise the changed flow
when it needs browser verification. Use the relevant security or data expert for changes that affect those areas
and the release checks when shipping. For a fix, repeat the checks that cover the changed behavior.
