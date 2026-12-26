---
name: propello-integrations
description: "Add a database, file storage, rate limits, bot protection, a generated secret, or an outside service (Stripe, Resend, Supabase, OpenAI…) to a Propello app. Use when a feature needs a platform resource, an API key, or another env var."
metadata:
  author: Propello
---

# Integrations on Propello

An app gets things in two ways: resources Propello creates and binds for it, and services the owner has their own
account with. Both are declared in `propello.json`. Change it with `edit_file` like any other file, and leave the entries
already there. Every entry needs a `reason` (10 to 300 characters) the owner will understand:

```json
"env": {
  "required": [{ "name": "STRIPE_SECRET_KEY", "reason": "Takes payments at checkout" }],
  "optional": []
},
"integrations": [
  { "type": "d1", "binding": "DB", "migrationsDir": "migrations", "reason": "Stores sign-ups from the contact form" },
  { "type": "ratelimit", "binding": "FORM_LIMIT", "limit": 5, "period": 60, "reason": "Stops spam on the contact form" }
]
```

`edit_file` then returns `propelloJson`: `error` if the file isn't valid, else `missingEnv` and the Env page link. An
invalid file is still saved, so a change can take several edits. Fix any `error` before you commit: a release refuses it.

## Resources Propello manages

| Type | Entry | Use |
|---|---|---|
| `d1` | `{ type: "d1", binding: "DB", migrationsDir?, reason }` | SQLite-compatible database, one per app. Needs a `d1.migrate` release step (`propello-release`). |
| `r2` | `{ type: "r2", binding: "FILES", reason }` | File storage, one per app. See the file rules below. |
| `ratelimit` | `{ type: "ratelimit", binding, limit, period: 10 \| 60, reason }` | Limits requests by a key you choose, such as an IP or user id. Put one on every public form and sign-in route. |
| `turnstile` | `{ type: "turnstile", siteKeyEnv, secretEnv, reason }` | Bot protection for forms, one per app. Verify the token on the server. |
| `secret` | `{ type: "secret", name, reason }` | A random production secret, generated on release (signing keys, `AUTH_SECRET`). |

1. Declare it in `integrations`. This needs no approval.
2. Bind it under the same name in the app's local runtime config, and read it from the server runtime `env`. The app's
   AGENTS.md says where both are.
3. Commit `propello.json` together with the code that uses it.

**In preview,** the dev server emulates `d1`, `r2`, and `ratelimit`. Use Turnstile's test keys, and put a development value
for each `secret` in `.dev.vars`. **On release,** Propello creates the real resource. The first release with a new type of
integration asks the owner to confirm. Only the owner can remove a resource, in the Propello app.

A static site needs none of this until it stores something. An email link is enough until the owner wants a contact form
or signup list, which then needs `d1`, `ratelimit`, and usually `turnstile`.

### Serving private files from `r2`

Serve them through a server route that:

- checks the session, and that this user may read this file
- sets `X-Content-Type-Options: nosniff`
- sets `Content-Disposition: attachment`, or shows only an explicit list of safe image types inline, with
  `Content-Security-Policy: sandbox`

Reject SVG and HTML uploads.

## Services the owner brings

Stripe, Resend, Supabase, OpenAI, and the like are the owner's own accounts. Walk them through the setup. Don't sign up
for them.

1. **Declare each key** in `env.required`, or in `env.optional` if the app works without it. A release is blocked until
   every required key has a production value.
2. **Preview uses test or sandbox keys only.** If the owner gives you one, use `set_env_var`. Otherwise they can add it on
   the Env page (`env.envUrl` in `get_context`). Never pass a live key to `set_env_var`.
3. **Production keys are entered by the owner** on the Env page. You can't set, view, or delete them. Never ask for a live
   key in chat.
4. **For random values** such as a signing secret, use `generate_secret`, once with `target: "preview"` and once with
   `target: "production"`, so the two never share a value. It won't replace a production value that's already set. Only
   the owner can, on the Env page.

`list_env_vars` shows which values are set. `list_integrations` shows what is declared, created, and bound.

**If a key leaks** (into chat, the repo, or the browser bundle), removing it isn't enough. Tell the owner which key it is.
They replace it in that service, then on the Env page.

## Reference

- `references/integrations-reference.md`: every integration type, and the env var names Propello reserves (`DB`, `FILES`,
  `JOBS_SECRET`, `PROPELLO_*`, `TURNSTILE_*`, …).
- [App integrations](https://propello.app/docs/integrations): a guide to share with the owner.
