import { handleApi } from '@webscale/core/api';
import { parseInput, parseJsonBody } from '@webscale/core/validation';
import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { projectUpdateSchema } from '@/features/projects/schema';
import { projectService } from '@/features/projects/server';
import { requireApiUser } from '@/lib/auth';

type Context = { params: Promise<{ id: string }> };

const idSchema = z.uuid();

export function GET(_request: NextRequest, { params }: Context) {
  return handleApi(async () => {
    const user = await requireApiUser();
    return projectService.get(user, parseInput(idSchema, (await params).id));
  });
}

export function PATCH(request: NextRequest, { params }: Context) {
  return handleApi(async () => {
    const user = await requireApiUser();
    const id = parseInput(idSchema, (await params).id);
    return projectService.update(user, id, await parseJsonBody(request, projectUpdateSchema));
  });
}

export function DELETE(_request: NextRequest, { params }: Context) {
  return handleApi(async () => {
    const user = await requireApiUser();
    await projectService.remove(user, parseInput(idSchema, (await params).id));
    return new Response(null, { status: 204 });
  });
}
