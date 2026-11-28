/**
 * REFERENCE CRUD LIST PAGE. Copy this structure for new resources (see the new-crud skill).
 * URL params → validated query → service → DataTable + Pagination.
 */
import { formatDate, formatMoney } from '@webscale/core/utils';
import { Download, Plus } from 'lucide-react';
import Link from 'next/link';
import { DataTable, type Column } from '@/components/data-table';
import { Forbidden } from '@/components/forbidden';
import { PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SearchInput, SelectFilter } from '@/components/url-filters';
import { ProjectRowActions } from '@/features/projects/components/project-row-actions';
import type { ProjectWithOwner } from '@/features/projects/repository';
import { PROJECT_STATUS_LABELS, projectQuerySchema } from '@/features/projects/schema';
import { projectService } from '@/features/projects/server';
import { APP_CURRENCY, APP_LOCALE } from '@/lib/app';
import { can, requireUser } from '@/lib/auth';

export const metadata = { title: 'Projects' };

const STATUS_VARIANT = {
  PLANNED: 'outline',
  ACTIVE: 'default',
  ON_HOLD: 'secondary',
  COMPLETED: 'secondary',
} as const;

export default async function ProjectsPage({ searchParams }: PageProps<'/projects'>) {
  const user = await requireUser();
  if (!can(user, 'project:read')) return <Forbidden />;

  const params = await searchParams;
  // Invalid params (e.g. ?page=abc) fall back to defaults instead of erroring.
  const parsed = projectQuerySchema.safeParse(params);
  const query = parsed.success ? parsed.data : projectQuerySchema.parse({});
  const result = await projectService.list(user, query);

  const columns: Column<ProjectWithOwner>[] = [
    {
      header: 'Nama',
      cell: (p) => <span className="font-medium">{p.name}</span>,
    },
    {
      header: 'Status',
      cell: (p) => (
        <Badge variant={STATUS_VARIANT[p.status]}>{PROJECT_STATUS_LABELS[p.status]}</Badge>
      ),
    },
    {
      header: 'Anggaran',
      className: 'text-right tabular-nums',
      cell: (p) => (p.budget === null ? '—' : formatMoney(p.budget, APP_CURRENCY, APP_LOCALE)),
    },
    {
      header: 'Tenggat',
      cell: (p) => (p.dueDate ? formatDate(p.dueDate, APP_LOCALE) : '—'),
    },
    { header: 'Pemilik', cell: (p) => p.owner.name ?? p.owner.email },
    {
      header: '',
      className: 'w-12 text-right',
      cell: (p) => (
        <ProjectRowActions
          id={p.id}
          name={p.name}
          canUpdate={projectService.canModify(user, p, 'update')}
          canDelete={projectService.canModify(user, p, 'delete')}
        />
      ),
    },
  ];

  const exportQuery = new URLSearchParams(
    Object.entries({ q: query.q, status: query.status }).filter((e): e is [string, string] =>
      Boolean(e[1]),
    ),
  );

  return (
    <>
      <PageHeader
        title="Projects"
        description="Contoh modul CRUD: daftar, filter, tambah, ubah, hapus."
        actions={
          <>
            {can(user, 'report:export') && (
              <Button variant="outline" asChild>
                <a href={`/api/projects/export?${exportQuery}`}>
                  <Download /> Export CSV
                </a>
              </Button>
            )}
            {can(user, 'project:create') && (
              <Button asChild>
                <Link href="/projects/new">
                  <Plus /> Project baru
                </Link>
              </Button>
            )}
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <SearchInput placeholder="Cari nama project…" />
        <SelectFilter
          param="status"
          allLabel="Semua status"
          options={Object.entries(PROJECT_STATUS_LABELS).map(([value, label]) => ({
            value,
            label,
          }))}
        />
      </div>

      <DataTable columns={columns} rows={result.items} empty="Belum ada project." />
      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        total={result.total}
        searchParams={params}
      />
    </>
  );
}
