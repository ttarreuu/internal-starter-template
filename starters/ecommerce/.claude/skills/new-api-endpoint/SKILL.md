---
name: new-api-endpoint
description: Add a JSON API route handler to the e-commerce store (Next.js app/api) using the core API envelope, Zod validation and auth. Use for mobile apps, marketplace/ERP integrations or third-party webhooks. Payment webhooks use the add-payment-provider skill instead; the store UI uses server actions.
---

# New API endpoint

Reference: `src/app/api/payments/[provider]/webhook/route.ts` (webhook with `handleApi`). For a collection/item API, follow the template below; services live in `src/features/<feature>/`.

## Template

```ts
// src/app/api/<things>/route.ts
import { apiSuccess, handleApi } from '@webscale/core/api';
import { parseInput, parseJsonBody } from '@webscale/core/validation';
import type { NextRequest } from 'next/server';
import { requireApiUser } from '@/lib/auth';

export function GET(request: NextRequest) {
  return handleApi(async () => {
    const user = await requireApiUser();                       // 401 JSON if not signed in
    const query = parseInput(querySchema, Object.fromEntries(request.nextUrl.searchParams));
    const { items, ...meta } = await listThings(user, query);
    return apiSuccess(items, { meta });
  });
}

export function POST(request: NextRequest) {
  return handleApi(async () => {
    const user = await requireApiUser();
    const input = await parseJsonBody(request, inputSchema);   // 400 bad JSON, 422 invalid
    return apiSuccess(await createThing(user, input), { status: 201 });
  });
}
```

Dynamic segment: `{ params }: { params: Promise<{ id: string }> }`, validate `id` with `z.uuid()`.

## Rules

- Always `handleApi`: return values → `{ ok: true, data }`, thrown `AppError` → `{ ok: false, error }` with the right status, unknown errors → 500 without details.
- Permissions: `requireApiUser('<permission>')` or `rbac.assert` inside the feature function. Public read endpoints must only return active products.
- Reuse the feature's Zod schemas (`src/features/<feature>/schema.ts`); PATCH uses `schema.partial()`.
- Webhooks from third parties: verify the signature first, return 401 on failure, make processing idempotent. Exclude the path from `src/proxy.ts` matcher if it doesn't need cookies (as `api/payments` is).
- Document the endpoint in the README.

Verify: `bun run typecheck`; if a server is running, `curl` the endpoint unauthenticated (expect 401) and with bad input (expect 422).
