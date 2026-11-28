---
name: new-api-endpoint
description: Add a JSON API route handler (Next.js app/api) using the core API envelope, Zod validation, auth and permission checks. Use when an endpoint is needed for a mobile app, integration, webhook or external client. The app's own UI uses server actions instead.
---

# New API endpoint

Reference: `src/app/api/projects/route.ts` (collection), `src/app/api/projects/[id]/route.ts` (item), `src/app/api/projects/export/route.ts` (CSV).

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
    const { items, ...meta } = await thingService.list(user, query);
    return apiSuccess(items, { meta });
  });
}

export function POST(request: NextRequest) {
  return handleApi(async () => {
    const user = await requireApiUser();
    const input = await parseJsonBody(request, inputSchema);   // 400 bad JSON, 422 invalid
    return apiSuccess(await thingService.create(user, input), { status: 201 });
  });
}
```

Dynamic segment: `{ params }: { params: Promise<{ id: string }> }`, validate `id` with `z.uuid()`.

## Rules

- Always `handleApi`: return values → `{ ok: true, data }`, thrown `AppError` → `{ ok: false, error }` with the right status, unknown errors → 500 without details.
- Permissions are enforced by the service (or `requireApiUser('<permission>')`), never only by the caller.
- Reuse the feature's Zod schemas (`src/features/<feature>/schema.ts`); PATCH uses `schema.partial()`.
- Webhooks from third parties: verify the signature first, return 401 on failure, make processing idempotent. Exclude the path from `src/proxy.ts` matcher if it doesn't need cookies.
- Document the endpoint in the README "API" table.

Verify: `bun run typecheck`; if a server is running, `curl` the endpoint unauthenticated (expect 401) and with bad input (expect 422).
