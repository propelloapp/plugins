# Move from Lovable

You can move a website or web app from Lovable to Propello while keeping your current site live—so visitors see zero downtime while you rebuild and test in preview. Use the [migration cost calculator](/migration-cost-calculator) to estimate your recurring and one-time costs first.

## 1. Pick your starting path

| What you have on Lovable | How to move it |
| --- | --- |
| **A website or landing pages** | Share your live URL or GitHub repository with your assistant and list any pages, forms, and redirects to keep. |
| **An app using your own Supabase project** | Export your code to GitHub. Your assistant can move the app to Propello while keeping your existing [Supabase project](/docs/integrations#connect-your-own-accounts) for accounts and data. |
| **An app on Lovable Cloud** | Export your code to GitHub and ask your assistant to inventory what needs a new home: data tables, user accounts, uploaded files, and any outside services. |

## 2. Ask your assistant to plan the move

Start a conversation with your [connected assistant](/docs/connect) and paste a prompt like this (replace the link with yours):

```text
Review my project at https://github.com/you/your-app and plan a move to Propello. List the pages, user accounts, data, files, and outside services it uses. Tell me what can stay as-is and what needs to be adapted, then build a preview using test data before we touch the live site.
```

Ask your assistant to flag any Lovable-specific features or scheduled tasks that need adapting. [Lovable export guide](https://docs.lovable.dev/tips-tricks/external-deployment-hosting)

## 3. Test everything in preview

1. Keep a backup of your code, database, and uploaded files before making changes.
2. Add test credentials on your project’s **Secrets & keys** page in [Propello](https://app.propello.app).
3. Test every important flow in the private preview: pages, mobile layout, forms, sign-in, file uploads, and payments.
4. Check how existing users will sign in after the move—switching auth providers can require users to sign in again or reset passwords.

## 4. Switch your domain

When the preview looks right:

1. Add your live credentials on the **Secrets & keys** page and update any login callback URLs or Stripe webhook URLs to your new address.
2. Launch the project on Propello and [connect your custom domain](/docs/build/domains).
3. Keep your old deployment running until you verify the new live site works end to end.

[Move your website or app](/docs/migrate) · [Compare Propello and Lovable](/vs/lovable) · [Migration cost calculator](/migration-cost-calculator)
