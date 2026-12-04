# Launch, checks, rollback, and code export

Every project has three separate spaces so your assistant can experiment freely without touching real visitors or live data:

| Space | What happens here |
| --- | --- |
| **Workspace** | Your assistant’s private cloud copy of the project where it edits files and runs tests. |
| **Preview** | A private link where you test changes using sample data and test keys. |
| **Live** | The published version at your public web address, using real data and production keys. |

## Launch a version

Review your preview first, make sure the project is on a hosting plan (**Launch** or **Launch Pro**), and tell your assistant:

```text
Save my changes and launch this version.
```

Before switching live traffic, Propello automatically:

1. **Saves a version** of your project so you can always go back to it.
2. **Runs built-in quality checks** for design, copy, mobile layout, SEO, accessibility, speed, and security.
3. **Tests a private copy** of the new version to make sure key pages respond cleanly before real visitors see it.
4. **Switches traffic over** only after every check passes.

## Owner approvals

Your assistant can build and prepare launches, while sensitive actions stay under your control in the [Propello dashboard](https://app.propello.app):

- **Missing live keys:** If your app needs a live Stripe, Resend, or other key, the launch pauses and gives you a link to enter it on the **Env** page. Your assistant never sees live credentials.
- **Risky changes:** Adding a new integration, changing launch steps, or making a breaking database change pauses and sends you a confirmation link to review and approve.

## Roll back or recover

You can view every launch and its check report on the project’s **Releases** page.

- **Automatic safety net:** If a brand-new launch fails its live health check, Propello automatically restores the previous live version.
- **Instant code rollback:** Spot a bug after launching? Roll back to an earlier release from the **Releases** page, or ask your assistant to roll back.
- **Database restore:** Before any database change, Propello saves a restore point (kept for up to 30 days). If a breaking database change prevents a simple rollback, you can restore both the previous version and its database point from the **Releases** page. Restoring discards data saved after that point and does not undo actions in outside services like Stripe.

## Export your code

Your code is always yours. On **Launch** or **Launch Pro**, open your project in [Propello](https://app.propello.app) to download a `.zip` of your saved code or copy a temporary read-only Git link to clone it elsewhere. Live secrets are never included in exports.

For technical launch rules and schemas, see [Platform reference](/docs/reference/platform).
