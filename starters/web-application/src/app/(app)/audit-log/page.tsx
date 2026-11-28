import { schemas } from '@webscale/core/validation';
import { formatDate, paginated, toSkipTake } from '@webscale/core/utils';
import { z } from 'zod';
import { DataTable } from '@/components/data-table';
import { Forbidden } from '@/components/forbidden';
import { PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { SearchInput } from '@/components/url-filters';
import { APP_LOCALE } from '@/lib/app';
import { can, requireUser } from '@/lib/auth';
import { db } from '@/lib/db';

export const metadata = { title: 'Audit Log' };

const querySchema = schemas.pagination.extend({
  q: z.string().trim().max(100).optional(), // matches action, e.g. "project." or "user.role"
});

export default async function AuditLogPage({ searchParams }: PageProps<'/audit-log'>) {
  const user = await requireUser();
  if (!can(user, 'audit:read')) return <Forbidden />;

  const params = await searchParams;
  const parsed = querySchema.safeParse(params);
  const query = parsed.success ? parsed.data : querySchema.parse({});
  const where = query.q ? { action: { contains: query.q, mode: 'insensitive' as const } } : {};

  const [items, total] = await db.$transaction([
    db.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { actor: { select: { name: true, email: true } } },
      ...toSkipTake(query),
    }),
    db.auditLog.count({ where }),
  ]);
  const result = paginated(items, total, query);

  return (
    <>
      <PageHeader title="Audit Log" description="Riwayat perubahan data oleh pengguna." />
      <div className="mb-4">
        <SearchInput placeholder="Filter aksi, mis. project." />
      </div>
      <DataTable
        rows={result.items}
        empty="Belum ada aktivitas."
        columns={[
          {
            header: 'Waktu',
            className: 'whitespace-nowrap',
            cell: (e) =>
              formatDate(e.createdAt, APP_LOCALE, { dateStyle: 'short', timeStyle: 'medium' }),
          },
          { header: 'Pengguna', cell: (e) => e.actor?.name ?? e.actor?.email ?? 'Sistem' },
          { header: 'Aksi', cell: (e) => <code className="text-xs">{e.action}</code> },
          {
            header: 'Data',
            cell: (e) => `${e.entity}${e.entityId ? ` · ${e.entityId.slice(0, 8)}` : ''}`,
          },
          {
            header: 'Detail',
            cell: (e) =>
              e.metadata ? (
                <code className="line-clamp-2 max-w-md text-xs break-all text-muted-foreground">
                  {JSON.stringify(e.metadata)}
                </code>
              ) : null,
          },
        ]}
      />
      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        total={result.total}
        searchParams={params}
      />
    </>
  );
}
