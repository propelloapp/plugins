---
name: propello-security
description: "Review and fix a Propello web app's security with propello check's security expert. Use before releasing a web app, when adding server functions or routes that touch data, or when fixing security/... findings."
metadata:
  author: Propello
---

# Security on Propello

A Propello web app runs pages, server functions, and server routes in one server bundle, with a SQLite-compatible
database through Drizzle and sign-in with Better Auth (see `AGENTS.md` for app details).
`exec "propello check --experts security"` reads the code and the built client bundle and reports `security/...`
findings with the file and line. Fix errors first.

## The rules

1. **Every server function or route that touches someone's data checks the session first**, then filters by that
   user (in the sample: `const userId = await currentUserId()` from `@/lib/auth`). A guard in the page's layout
   protects the page, not the function: anyone can call it by URL. Admin actions check an admin role on the server.
2. **No secret in client code.** Anything a component or route component imports ends up in the browser. Read
   secrets only in server functions and server routes, from the server runtime `env` (see `AGENTS.md`). No `VITE_` secrets.
3. **No SQL built by interpolation.** Drizzle's query builder, or `.prepare("… WHERE id = ?").bind(id)`.
4. **No raw HTML from people.** `dangerouslySetInnerHTML` only with sanitized output.
5. **CORS stays closed.** No `Access-Control-Allow-Origin: *` on an API.
6. **`.dev.vars` is never committed.**
7. **Public forms and sign-in get a rate limit** (and Turnstile for forms): `propello-integrations`.

## When a key leaked

If a finding shows a real key in the repo or the bundle, removing it isn't enough: it must be rotated. Tell the owner
which key, in plain words, and that they replace it in that service and then on the Env page. Fix the code and
verify the affected behavior and finding in the same verification pass.
