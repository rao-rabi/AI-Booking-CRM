## What
<!-- One or two sentences: what this PR changes. -->

## Why
<!-- The problem it solves or the step of the plan it completes. -->

## How to test
1.
2.

## Screenshots
<!-- Required for any UI change. Delete for non-UI PRs. -->

## Security checklist
- [ ] Every new server action calls `requireMember()` and parses input with Zod
- [ ] New tables have `workspace_id` and an RLS policy
- [ ] No secrets, `.env` files or debug logs committed
- [ ] User-facing errors are friendly sentences
- [ ] AI output (if any) is validated and only applied after a human action

## Checks
- [ ] `pnpm typecheck && pnpm lint && pnpm test` pass locally
- [ ] Tests added or updated for new logic
- [ ] Under ~400 changed lines (or the reason it isn't)

## How AI was used
<!-- What the AI coding assistant did, what I changed or rejected, and what I verified myself. -->
