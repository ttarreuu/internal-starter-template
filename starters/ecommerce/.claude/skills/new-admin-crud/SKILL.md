---
name: new-admin-crud
description: Add an admin-managed resource to the e-commerce store (e.g. categories, vouchers, banners, shipping zones) with Prisma model, validation, permission-checked and audited writes, and admin list/create/edit pages. Use when staff need to manage a new kind of store data.
---

# New admin-managed resource

Reference implementation: **products**: `src/features/catalog/{schema,admin,actions}.ts`, `src/features/catalog/components/product-form.tsx`, pages in `src/app/admin/products/`.
For resources with real business rules (state machines, money, stock), follow the pure-service pattern of `src/features/orders/service.ts` + `store.ts` + `service.test.ts` instead.

## Steps

1. **Model:** add to `prisma/schema.prisma` (UUID id, `@map` snake_case, `@@map("<things>")`). Migration: `bun run db:migrate --name add_<things>`, then append `ALTER TABLE "<things>" ENABLE ROW LEVEL SECURITY;`.
2. **Permission:** reuse `product:manage` or add one in `src/lib/rbac.ts` (grant to ADMIN via `*` and to STAFF explicitly).
3. **Schema:** `src/features/<feature>/schema.ts`. Checkboxes via the `checkbox` preprocess pattern, money as `z.coerce.number().int()`, slugs via `schemas.slug`. Add `schema.test.ts` for refinements.
4. **Writes:** `src/features/<feature>/admin.ts`: every function starts with `rbac.assert(actor.role, '<permission>')`, logs `audit.log({ action: '<thing>.created' | '.updated', … })`, maps unique violations to field errors (`mapUniqueError` pattern).
5. **Actions:** `actions.ts` (`requireUser` → `parseInput` → admin function; `revalidatePath` + `redirect` outside `try`).
6. **Pages:** copy `src/app/admin/products/` (list with `DataTable` + `SearchInput` + `Pagination`, `new`, `[id]/edit`). Add the permission check at the top of each page and a link in `NAV` (`src/app/admin/layout.tsx`).
7. **Storefront use (if public):** read-only query in `src/features/<feature>/queries.ts`, filtering to active/visible rows.

Verify: `bun run typecheck && bun run test && bun run lint && bun run build`.
