/**
 * Reference JSON API (for mobile apps, integrations). The web UI uses server actions instead.
 * GET  /api/projects?page=1&pageSize=20&q=&status=   → paginated list
 * POST /api/projects  { name, status?, budget?, dueDate?, description? } → 201
 */
import { apiSuccess, handleApi } from '@webscale/core/api';
import { parseInput, parseJsonBody } from '@webscale/core/validation';
import type { NextRequest } from 'next/server';
import { projectInputSchema, projectQuerySchema } from '@/features/projects/schema';
import { projectService } from '@/features/projects/server';
import { requireApiUser } from '@/lib/auth';

export function GET(request: NextRequest) {
  return handleApi(async () => {
    const user = await requireApiUser();
    const query = parseInput(projectQuerySchema, Object.fromEntries(request.nextUrl.searchParams));
    const { items, ...meta } = await projectService.list(user, query);
    return apiSuccess(items, { meta });
  });
}

export function POST(request: NextRequest) {
  return handleApi(async () => {
    const user = await requireApiUser();
    const input = await parseJsonBody(request, projectInputSchema);
    return apiSuccess(await projectService.create(user, input), { status: 201 });
  });
}
