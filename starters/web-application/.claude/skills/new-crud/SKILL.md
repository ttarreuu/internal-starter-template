---
name: new-crud
description: Add a complete CRUD resource to the web application (Prisma model + migration, Zod schema, repository, service with permissions and audit log, server actions, list/create/edit pages, sidebar entry, unit tests) by copying the Projects reference implementation. Use for any new entity such as invoices, clients, bookings, employees, inventory items.
---

# New CRUD resource

The reference implementation is **Projects**. Copy its structure; don't invent a new one. Below, `<thing>` = singular kebab-case (`invoice`), `<Thing>` = PascalCase, `<things>` = plural.

## 1. Agree on the model (ask if unclear)

Fields + types, required/optional, which enum statuses, who may read/create/update/delete (own vs any). Money fields are `Int` (rupiah).

## 2. Database

- `prisma/schema.prisma`: add `model <Thing>` modeled on `model Project` (UUID id, `@map` snake_case columns, `@@map("<things>")`, `createdAt`/`updatedAt`, indexes on foreign keys and filter columns). Add the back-relation on `User` if it has an owner.
- `bun run db:migrate --name add_<things>` (needs `DIRECT_URL`). Without a database, write the migration offline from the committed schema:
  `mkdir -p prisma/migrations/<timestamp>_add_<things> && git show HEAD:./prisma/schema.prisma > .old.prisma && bunx prisma migrate diff --from-schema .old.prisma --to-schema prisma/schema.prisma --script > prisma/migrations/<timestamp>_add_<things>/migration.sql && rm .old.prisma`
- Append to the new migration: `ALTER TABLE "<things>" ENABLE ROW LEVEL SECURITY;`

## 3. Permissions

`src/lib/rbac.ts`: add `<thing>:read`, `<thing>:create`, `<thing>:update:own|any`, `<thing>:delete:own|any` to `PERMISSIONS` and grant them per role.

## 4. Feature folder: copy `src/features/projects/` → `src/features/<things>/`

| File | Change |
|---|---|
| `schema.ts` | fields, labels for enums, query schema filters |
| `repository.ts` | model name, `include`, search fields |
| `service.ts` | permission names, audit action names (`<thing>.created` …), extra business rules |
| `server.ts` | wiring (usually only renames) |
| `actions.ts` | schema + service names, paths |
| `components/<thing>-form.tsx`, `<thing>-row-actions.tsx` | fields, labels, links |
| `service.test.ts` | adapt the in-memory repo; keep the ownership and audit tests; add tests for new rules |

## 5. Pages: copy `src/app/(app)/projects/` → `src/app/(app)/<things>/`

list page (columns, filters, export link if needed), `new` and `[id]/edit` pages, modeled on `src/app/(app)/projects/page.tsx`, `src/app/(app)/projects/new/page.tsx` and `src/app/(app)/projects/[id]/edit/page.tsx`. Keep `requireUser()` + `<Forbidden />` checks.
Optional JSON API: copy `src/app/api/projects/` (see the `new-api-endpoint` skill).

## 6. Navigation

`src/lib/navigation.ts`: add an item with a `lucide-react` icon and the read permission.

## 7. Verify

`bun run typecheck && bun run test && bun run lint && bun run build`. Report what was created and anything not verified (e.g. migration not applied).
