# Sign-in, data, files, and outside services

Propello includes the essentials most websites and web apps need out of the box—and lets you connect your own accounts for payments, email, or an existing database.

## Included with Propello

Every included capability works automatically in preview (even on the **Free** plan) and scales to production automatically when you launch on **Launch** or **Launch Pro**. Just ask your assistant in plain English:

- **Sign-in & user accounts:** Web apps include email-and-password sign-in, private per-user data, bot protection, and login rate limits out of the box. Your Propello account email is set up as the app’s first admin.
- **Saved app data:** Built-in database storage (powered by Cloudflare D1) included in your hosting plan—kept private on the server so visitors can’t access other users’ records.
- **File uploads:** Built-in file storage (powered by Cloudflare R2) for images, avatars, PDFs, and downloads.
- **Form spam protection & request limits:** Automatic bot protection (Cloudflare Turnstile) and rate limiting on public forms and sign-in routes.

Example prompt to add file uploads and form protection:

```text
Let signed-in users upload a profile photo using Propello file storage, and add bot protection and rate limiting to the public contact form.
```

If you later stop using a database, file bucket, or spam widget, ask your assistant to remove it and launch the update—then remove the unused resource on the project’s **Integrations** page in [Propello](https://app.propello.app).

## Connect your own accounts

For services billed through your own provider account, ask your assistant to wire them up, test with sandbox/test keys in preview, and enter your live keys on the **Secrets & keys** page before launching:

- **Stripe (payments & subscriptions):** Ask your assistant what you want to sell. Test checkout with Stripe sandbox keys and test price IDs in preview, then add live keys and register your live webhook URL in Stripe before launching. [Stripe keys](https://docs.stripe.com/keys) · [Webhooks](https://docs.stripe.com/webhooks)
- **Resend (transactional email):** Verify your sending domain in Resend, test with a restricted key and test inbox in preview, then add your live `RESEND_API_KEY` on the **Secrets & keys** page. [Resend API keys](https://resend.com/docs/api-reference/api-keys/create-api-key) · [Sending domains](https://resend.com/docs/dashboard/domains/introduction)
- **Supabase (existing Postgres, auth, or storage):** Keep a Supabase project you already own. Use a separate test project or branch for preview, then add your live project URL and keys on the **Secrets & keys** page and update your allowed auth callback URLs in Supabase. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)

Example prompt to add Stripe:

```text
Add a Stripe checkout button for a $19/month Pro plan. Declare the Stripe keys and webhook secret we need, and set it up so I can test it in preview first.
```

## How Propello protects your secrets

- **Live keys stay out of chat and code:** Your assistant can help configure test keys for preview or generate random signing secrets without ever viewing them, but it cannot view, set, or delete production keys. You manage live credentials yourself on the project’s **Secrets & keys** page in Propello.
- **Preview and live stay isolated:** Propello blocks live provider keys from being pasted into preview and automatically generates separate random signing secrets for preview and production.
- **No accidental broken launches:** If a required production key is missing, Propello pauses the launch and links you straight to the **Secrets & keys** page to add it.
