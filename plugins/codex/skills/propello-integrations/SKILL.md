---
name: propello-integrations
description: "Add a database, file storage, a secret, rate limits, Turnstile or a third-party service (Stripe, Resend, Supabase, OpenAI…) to a Propello app. Use when a feature needs something the platform provides or an API key."
metadata:
  author: Propello
---

# Integrations on Propello

What an app gets from the platform is declared in `propello.json` with a plain-language `reason` the owner reads.
Declaring needs no approval. In preview, `d1` (SQLite-compatible database), `r2` (object storage), and `ratelimit`
are emulated locally by the dev server once bound in the app's runtime config (see `AGENTS.md`). The first release
that needs a real resource creates it and lists it in its plan. Only the owner removes one, in the dashboard.

## Adding one

1. **Declare it** with `configure_app { appId, integrations: [...] }` (the whole list: each call replaces the
   section). Every entry needs a `reason` the owner will understand ("Stores sign-ups from the contact form").
2. **Bind it locally** in the app's runtime config (see `AGENTS.md`), using the same binding name. Secrets from
   `env.required`/`env.optional` are bound there automatically by the starter apps.
3. **Use it** in server code through the server runtime `env` (see `AGENTS.md`).
4. **Preview, commit the contract with the code that uses it, release.**

| Type | Entry | Notes |
|---|---|---|
| `d1` | `{ type: "d1", binding: "DB", reason, migrationsDir? }` | One per app (SQLite-compatible database). Add a `d1.migrate` release step (`propello-release`). |
| `r2` | `{ type: "r2", binding: "FILES", reason }` | One per app (object storage). Serve private files through a server route that checks the session, sets `X-Content-Type-Options: nosniff` and `Content-Disposition: attachment` (or an explicit safe-image allowlist with `Content-Security-Policy: sandbox`), and rejects SVG/HTML uploads. |
| `ratelimit` | `{ type: "ratelimit", binding, limit, period: 10 \| 60, reason }` | Per key you choose (an IP, a user id). Put one on every public form and sign-in route. |
| `turnstile` | `{ type: "turnstile", siteKeyEnv, secretEnv, reason }` | One per app (bot protection). Use test keys locally for preview; Propello provisions real keys on release. Verify the token on the server. |
| `secret` | `{ type: "secret", name, reason }` | A random production secret Propello generates on release (signing keys, `AUTH_SECRET`). Supply a local dev value in `.dev.vars` for preview (like the starter's `scripts/dev-secret.ts`). |

## Keys for third-party services (Stripe, Resend, OpenAI, …)

These are the owner's own accounts.

1. Declare each key in `env.required` (or `env.optional`) with `configure_app`, with a reason. A release is blocked
   until every required key has a production value.
2. **Preview:** a test/sandbox key only—never pass a production key of any provider to `set_env_var`. If the owner
   gives you a test key, `set_env_var { key, value }` (preview only). Otherwise ask them to add it at the Env page link
   from `get_context`.
3. **Production:** always the owner in the Propello app, at the Env page link. MCP cannot set, view, or delete
   production secrets—never ask for a live key in chat.
4. A random value you don't need to see (a webhook signing secret you generate, an admin password): call
   `generate_secret { key, target: "preview" }` and `generate_secret { key, target: "production" }` separately so
   preview (`.dev.vars`) and production never share the same secret. MCP can generate secrets without viewing them,
   and only the owner can view or delete production secrets in the Propello app.

`list_env_vars` shows which are set where; `list_integrations` shows what's declared, created and bound.

Names Propello reserves (`DB`, `FILES`, `JOBS_SECRET`, `PROPELLO_*`, `TURNSTILE_*`, …) can't be set by hand. Full list of integration types and reserved env var names: `references/platform-reference.md`.

Share [App integrations](https://propello.app/docs/integrations) with the owner for provider setup, plan limits, and preview behavior.
