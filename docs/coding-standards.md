# Coding Standards

Lint and format rules are enforced by `core/configs/eslint.js` and `core/configs/prettier.json`. This file covers what tools can't check.

## Naming

| Thing | Convention | Example |
|---|---|---|
| Files (TS) | kebab-case | `order-service.ts` |
| React components | kebab-case file, PascalCase export | `product-card.tsx` → `ProductCard` |
| Types, interfaces, classes | PascalCase, no `I` prefix | `PaymentProvider` |
| Functions, variables | camelCase, verb-first for functions | `createOrder`, `isActive` |
| Constants | UPPER_SNAKE only for true constants | `ERROR_STATUS` |
| Zod schemas | camelCase + `Schema` | `createProductSchema` |
| Env vars | UPPER_SNAKE; client-exposed vars use the `NEXT_PUBLIC_` prefix | `NEXT_PUBLIC_SUPABASE_URL`, `CONTACT_WEBHOOK_URL` |
| DB tables / Prisma models | PascalCase singular model, `@@map` snake_case plural | `model OrderItem` → `order_items` |

## Next.js conventions (all starters)

- Server Components by default; `'use client'` only on small interactive leaves.
- Routes in `src/app/`; route files stay thin (read params, call a service or content getter, render).
- Metadata via `export const metadata` / `generateMetadata`; public sites build it with `pageMetadata()` from `src/lib/seo.ts`.
- Env through `src/env.ts` (`createEnv`), never `process.env` in feature code (exception: `NEXT_PUBLIC_*` values that must be inlined into client code).
- Images via `next/image`, links via `next/link`, fonts via `next/font`.

## Feature file layout (web-application, ecommerce)

```text
src/features/<feature>/
├── schema.ts      Zod schemas + inferred types (shared by client and server)
├── service.ts     createXService(deps): business rules + permission checks; takes `actor`, throws AppError; no Request/Response
├── repository.ts  interface + Prisma implementation (the service depends on the interface)
├── server.ts      wires the service with real deps (db, audit); import this from pages/actions/routes
├── actions.ts     'use server' actions: requireUser → parseInput → service → revalidate/redirect
├── components/    UI for this feature
└── service.test.ts
```

API routes (`app/api/**/route.ts`) are thin: `handleApi(async () => service.x(await parseJsonBody(req, schema)))`.

## Errors

- Throw `AppError.*` for expected failures (not found, forbidden, validation, conflict).
- Let unexpected errors bubble; `handleApi`/`apiError` logs them and returns a generic 500.
- Never put secrets, SQL or stack traces in error messages.
- Use `Result` only where failure is a normal outcome the caller branches on (e.g. form field errors).

## Validation

- Every boundary validates: request body, query params, form data, webhook payloads, env.
- Define a schema once in `schema.ts`; reuse it for the form (client) and the action/route (server).
- Prefer `schemas.*` from core (email, phoneId, slug, moneyMinor, pagination) over new regexes.

## Components

- Props typed with an exported interface. No `any`.
- Content comes in through props; no hardcoded customer copy inside reusable components.
- Generic enough for 2–3 known use cases, not more. Prefer a new variant over a dozen boolean props.

## Testing (Vitest)

Test what breaks money, access or data:

- services (pricing, cart totals, stock, order state transitions)
- RBAC / permission checks
- validation schemas with edge cases
- API envelope and error mapping

Don't test framework glue or static markup. Test files sit beside the code: `x.ts` → `x.test.ts`.
Keep services pure enough to test with an in-memory fake repository; no DB required for unit tests.

## Commits

Conventional commits: `feat(web-app): add invoice CRUD`, `fix(core): …`, `docs: …`, `chore: …`.
