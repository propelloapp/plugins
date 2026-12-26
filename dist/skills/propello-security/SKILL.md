---
name: propello-security
description: "Security rules for Propello apps: sessions, access to people's data, secrets, sign-in, and OAuth callbacks on preview links. Use when adding sign-in, or a server function, route, or form that handles user data, before releasing a web app, or when fixing security/... findings."
metadata:
  author: Propello
---

# Security on Propello

These rules apply to every app, whatever its stack or age. The app's AGENTS.md or its auth module has the names of its
own helpers. `exec "propello check --experts security"` reports `security/...` findings for a web app, with the file and
line. Fix errors first.

## Rules

1. **Check the session first in every server function and route that touches someone's data,** then filter by that user's
   id. In the web app starter: `const userId = await currentUserId()`. A guard on a page or layout protects only the page:
   anyone can call the function behind it by URL.
2. **Check the admin role on the server** for every admin action. Hiding a button isn't a check.
3. **Keep secrets out of client code.** Anything a component imports ends up in the browser, and so does every `VITE_`
   variable. Read secrets from the server runtime `env`, in server functions and routes only.
4. **Use the app's auth library** (Better Auth in the starter) and its plugins. Don't write your own sign-in, sessions, or
   password storage, and don't turn off its origin checks.
5. **Parameterize SQL.** Use the query builder, or `.prepare("… WHERE id = ?").bind(id)`. Never build SQL from strings.
6. **Sanitize HTML that came from people** before rendering it (`dangerouslySetInnerHTML`, `set:html`).
7. **Keep CORS closed.** No `Access-Control-Allow-Origin: *` on an API.
8. **Never commit `.dev.vars`.**
9. **Rate-limit public forms and sign-in,** and add Turnstile to public forms (`propello-integrations`).

If a finding names a helper or settings page that this app doesn't have, use the app's own session helper, and the Env
page for keys.

## Sign-in on preview links

- Test sign-in, cookies, and redirects through the link from `get_preview_url`, not the sandbox's localhost.
- For absolute URLs and OAuth callbacks, use that link's origin: `new URL(preview.url).origin` plus the path. Never
  include `?pt=`, which is the token that opens the preview.
- Register the preview and live callback URLs separately with the provider.

**In an older app** whose dev server sees a localhost URL instead of the preview origin, add a development-only server
entrypoint (`src/server.ts`) that runs before auth and routing. It should:

1. restore the request URL from `x-propello-preview-origin`
2. restore `Origin` only when `x-propello-original-origin` equals that preview origin
3. delete both headers before passing the request on

Trust those headers only in development, behind Propello's authenticated preview proxy.

## When a key leaked

If a real key is in the repo, its history, or the browser bundle, removing it isn't enough. Tell the owner which key it is.
They replace it in that service, then on the Env page. Then fix the code and run the security check again.
