/**
 * Reporting pattern: CSV export with the same filters as the list page.
 * GET /api/projects/export?status=ACTIVE&q=toko
 */
import { handleApi } from '@webscale/core/api';
import { toCsv } from '@webscale/core/utils';
import { parseInput } from '@webscale/core/validation';
import type { NextRequest } from 'next/server';
import { PROJECT_STATUS_LABELS, projectQuerySchema } from '@/features/projects/schema';
import { projectService } from '@/features/projects/server';
import { requireApiUser } from '@/lib/auth';

const MAX_ROWS = 5000;

export function GET(request: NextRequest) {
  return handleApi(async () => {
    const user = await requireApiUser('report:export');
    const filters = parseInput(
      projectQuerySchema,
      Object.fromEntries(request.nextUrl.searchParams),
    );
    // Validated pageSize caps at 100 for the UI; exports read a larger single page.
    const { items } = await projectService.list(user, { ...filters, page: 1, pageSize: MAX_ROWS });

    const csv = toCsv(items, [
      { header: 'Nama', value: (p) => p.name },
      { header: 'Status', value: (p) => PROJECT_STATUS_LABELS[p.status] },
      { header: 'Anggaran (IDR)', value: (p) => p.budget },
      { header: 'Tenggat', value: (p) => p.dueDate?.toISOString().slice(0, 10) },
      { header: 'Pemilik', value: (p) => p.owner.name ?? p.owner.email },
      { header: 'Dibuat', value: (p) => p.createdAt },
    ]);
    const date = new Date().toISOString().slice(0, 10);
    return new Response(csv, {
      headers: {
        'content-type': 'text/csv; charset=utf-8',
        'content-disposition': `attachment; filename="projects-${date}.csv"`,
      },
    });
  });
}
