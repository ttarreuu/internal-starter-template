---
name: review
description: Review code changes (the current git diff, a branch, or named files) against Webscale conventions. Checks security, validation, authorization, error handling, money handling, tests and docs. Use when asked to review, check, or audit code before committing or merging.
---

# Code review

## Scope

1. Changed files: `git diff --stat` and `git diff` (staged and unstaged), or the branch/files the user named.
2. Read the nearest `CLAUDE.md` for the area you're reviewing. Its rules are the checklist's first item.
3. Read only changed files and what they directly call. Don't scan the whole repo.

## Checklist (report only real problems)

**Security & data**
- External input (body, form, query, params, webhook) validated with Zod (`parseInput`, `parseJsonBody`, `safeParse`) before use.
- Authorization inside the service/handler (`rbac.assert`, `assertOwnOrAny`, `requireApiUser(perm)`), not only by hiding UI or in a layout/proxy.
- No secrets in code or in `NEXT_PUBLIC_*`/`PUBLIC_*`; new env vars are in `src/env.ts` (or `astro.config.mjs`) **and** `.env.example`.
- New tables: migration includes `ENABLE ROW LEVEL SECURITY`.
- Error responses don't leak internals (use `AppError` + `handleApi`/`actionError`).
- No open redirects (`safeRedirectPath`), no `dangerouslySetInnerHTML` except `serializeJsonLd`.

**Correctness**
- Money is integer minor units; display through `formatMoney`/`money()`. No floats, no client-supplied prices.
- Server actions: `redirect`/`revalidatePath` outside `try`, or `actionError` (which rethrows Next.js control flow).
- State changes that must be atomic use a transaction or a conditional `updateMany`.
- Writes that matter are audited (`audit.log`), updates with `diffChanges`.

**Maintainability**
- Business rules in services/lib, not in components or route files.
- Reuses `@webscale/core` / `@webscale/modules` / existing components instead of re-implementing.
- No new dependency without a stated reason.
- Tests added/updated for business rules (services, pricing, permissions). Not for markup.
- Docs updated where a fact changed (the file that owns it, not a copy).

## Output

Group findings by severity: **Must fix** (bugs, security), **Should fix** (conventions, missing tests), **Nit**. For each: `file:line`, the problem, the concrete fix. If nothing is wrong, say so in one line. Don't pad the review.
