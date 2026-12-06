# Active workspace hours

Every Propello account includes a monthly pool of **active workspace hours**, shared across your projects. Your workspace runs in a secure, isolated cloud sandbox, and hours count while your workspace is awake for development, checks, private previews, and release steps that run there—including the short idle period before it goes to sleep automatically.

> **About preview links:** Opening or sharing your private preview link (`*-preview.propello.space`) wakes your workspace and uses active workspace hours. Keep preview links for private review, and share your **production web address** with visitors instead.

## What uses active workspace hours

- **Development and checks:** Whenever your AI assistant reads files, edits code, installs packages, or runs checks in your workspace.
- **Private previews:** Whenever you, or anyone you share the preview link with, opens or browses it. Each visit wakes your workspace dev server.
- **Release steps in your workspace:** Building your project and running pre-launch quality checks before publishing.

## What never uses active workspace hours

- **Visitors on production:** Your published websites and web apps run on edge hosting. Visitor traffic counts toward monthly visits, never active workspace hours.
- **Asleep workspaces:** Once your workspace goes to sleep, the meter stops.

## How automatic sleep saves hours

You do not need to stop your workspace manually. Idle workspaces go to sleep automatically after about **5 minutes of inactivity** (with a 15-minute safety backstop), so pausing between prompts or leaving an inactive tab open will not keep draining your pool.

## Where your active workspace hours come from

Your account starts with **4 active workspace hours/month** on Free. Paid plans **replace** (do not add to) Free’s 4 hours, and every paid plan on your account adds its hours to one shared monthly pool that resets on the **1st of every month (UTC)**:

| Plan | Price | Active workspace hours | Scope |
| --- | --- | --- | --- |
| **Free** | $0/month | 4 hours/month | Account-wide (private previews; replaced by any paid plan) |
| **Build** | $5/month | +100 hours/month | Account-wide (private previews) |
| **Launch** | $8/month per project | +40 hours/month | Per project (stacks across projects) |
| **Launch Pro** | $25/month per project | +100 hours/month | Per project (stacks across projects) |

For example, two projects on **Launch** give you 80 active workspace hours per month shared across all your projects (or 180 with the **Build** plan added).

You can check your remaining balance and add hours anytime in [Billing → Active workspace hours](https://app.propello.app/billing#build-time).

## What happens if you run out

Propello has no surprise overage charges, and **your published websites and web apps stay online**:

- Workspace development, private previews, and new releases pause until the 1st of next month.
- Add the **Build** plan or upgrade a project to **Launch** or **Launch Pro** in [Billing](https://app.propello.app/billing#build-time) to resume immediately.
