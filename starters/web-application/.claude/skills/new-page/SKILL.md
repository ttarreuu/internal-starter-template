---
name: new-page
description: Add a page to the web application (signed-in area with sidebar, or a public/auth page) following the starter's auth, permission and layout conventions. Use for dashboards, reports, settings, detail views or any new route that isn't a full CRUD resource.
---

# New page

## Where

| Page type | Location | Layout |
|---|---|---|
| Signed-in app page | `src/app/(app)/<route>/page.tsx` | sidebar + header from `src/app/(app)/layout.tsx` |
| Auth/public page | `src/app/(auth)/<route>/page.tsx` | centered card; also add the path to `PUBLIC_PATHS` in `src/proxy.ts` |

For a full resource with list/create/edit, use the `new-crud` skill instead.

## Template (signed-in)

```tsx
import { Forbidden } from '@/components/forbidden';
import { PageHeader } from '@/components/page-header';
import { can, requireUser } from '@/lib/auth';

export const metadata = { title: 'Laporan' };

export default async function ReportsPage({ searchParams }: PageProps<'/reports'>) {
  const user = await requireUser();
  if (!can(user, 'report:export')) return <Forbidden />;
  const params = await searchParams; // validate with a Zod schema + safeParse before use
  // fetch through a feature service/query, e.g. src/features/reports/service.ts
  return <PageHeader title="Laporan" />;
}
```

## Rules

- Data comes from `src/features/<feature>/` functions that take `user` and check permissions. Don't query `db` in the page unless it's a trivial read.
- Reports: add aggregate functions to `src/features/reports/service.ts` (pattern: `getProjectStats`); CSV export via a route handler like `src/app/api/projects/export/route.ts`.
- Add a sidebar entry in `src/lib/navigation.ts` if users should find it there (with `permission`).
- Interactive bits go in small `'use client'` components under `src/features/<feature>/components/`; the page stays a Server Component.
- UI from `src/components/` and `src/components/ui/` (shadcn). Need another shadcn component? `bunx shadcn@latest add <name>`.

Verify with `bun run typecheck && bun run build`.
