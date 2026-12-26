# Integration facts

## Integrations (`integrations[].type`)

- `d1`
- `r2`
- `turnstile`
- `secret`
- `ratelimit`

## Reserved environment variable names

Names Propello binds itself (refused by `set_env_var` / `propello.json` `env`):

- Exact names: `FILES`, `AUTH_SECRET`, `JOBS_SECRET`, `AUTH_RATE_LIMIT`, `ASSETS`, `DB`, `TURNSTILE_SITEKEY`, `TURNSTILE_SECRET`
- Prefixes: `PROPELLO_*`, `TURNSTILE_*`
