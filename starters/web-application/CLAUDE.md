# Web Application Starter (Next.js)

Internal business apps: SaaS, CRM, inventory, booking, HR. Next.js 16 App Router · shadcn/ui · Prisma 7 + PostgreSQL · Supabase Auth.

## Where things are

| Need | File |
|---|---|
| Env vars (lazy, validated) | `src/env.ts` + `.env.example` |
| DB client | `src/lib/db.ts` (`db`) · schema `prisma/schema.prisma` |
| Current user / guards | `src/lib/auth.ts`: `requireUser()`, `requireApiUser(perm?)`, `can()` |
| Roles & permissions | `src/lib/rbac.ts` (the only permission matrix) |
| Audit / notifications | `src/lib/audit.ts` (`audit.log`), `src/lib/notifications.ts` (`notifier.notify`) |
| Session refresh + login redirects | `src/proxy.ts` |
| Sidebar items | `src/lib/navigation.ts` |
| App name, locale, currency | `src/lib/app.ts` |
| Shared UI | `src/components/` (`data-table`, `pagination`, `url-filters`, `form`, `page-header`, `forbidden`) |
| shadcn primitives (generated) | `src/components/ui/`: add with `bunx shadcn@latest add <name>`, don't hand-edit |
| **Reference CRUD** | `src/features/projects/` + `src/app/(app)/projects/` + `src/app/api/projects/` |

## Feature layout (copy `features/projects`)

`schema.ts` (Zod) → `repository.ts` (interface + Prisma impl) → `service.ts` (pure rules, takes `actor`) → `server.ts` (wired instance) → `actions.ts` (`'use server'`) → `src/features/projects/components/` → pages in `app/(app)/<feature>/`. Tests: `service.test.ts` with an in-memory repository.

## Rules

- **Authorization lives in services.** Every service method takes `actor: CurrentUser` and calls `rbac.assert` / `rbac.assertOwnOrAny`. Pages hide UI with `can()`, but that's cosmetic. The proxy only redirects; it is not a security boundary.
- Pages: `const user = await requireUser()` first; render `<Forbidden />` when the page permission is missing.
- Server actions: `try { requireUser → parseInput → service } catch (e) { return actionError(e) }`, then `revalidatePath` + `redirect` **outside** the try.
- Route handlers: wrap in `handleApi`; use `requireApiUser()` (401/403 JSON, no redirects).
- List pages read filters from `searchParams`, validate with `safeParse`, and fall back to defaults.
- Log every create/update/delete with `audit.log` (use `diffChanges` for updates).
- Never import `src/lib/db.ts` or `features/*/server.ts` from a `'use client'` file.
- Money = integer rupiah (`formatMoney`). Dates in DB as UTC.

## Database

- Change `prisma/schema.prisma` → `bun run db:migrate --name <change>` (needs `DIRECT_URL`).
- **Every new table: add `ALTER TABLE "<table>" ENABLE ROW LEVEL SECURITY;` to its migration.** Supabase exposes `public` tables through its Data API with the public key; RLS without policies blocks that. Prisma (table owner) is unaffected.
- `User.id` = Supabase `auth.users.id`. Profiles are created on first sign-in (`src/lib/auth.ts`); `INITIAL_ADMIN_EMAIL` becomes ADMIN.
- Generated client: `src/generated/prisma` (gitignored; `bun install` runs `prisma generate`). Don't read it.

## Env gotcha

`NEXT_PUBLIC_*` values are inlined at **build** time. Set them in the build environment, not only at runtime.

## Commands

```bash
bun run dev          # http://localhost:3000
bun run typecheck    # prisma generate + next typegen + tsc
bun run test         # vitest
bun run build
bun run db:migrate | db:deploy | db:seed | db:studio
```

## Skills

Task workflows in `.claude/skills/`: `new-api-endpoint`, `new-component`, `new-crud`, `new-page`, plus shared `review`, `run-tests`, `deploy-prep`. Use them instead of exploring the codebase for patterns.
