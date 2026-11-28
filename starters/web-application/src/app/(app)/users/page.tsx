import { schemas } from '@webscale/core/validation';
import { formatDate } from '@webscale/core/utils';
import { z } from 'zod';
import { DataTable, type Column } from '@/components/data-table';
import { Forbidden } from '@/components/forbidden';
import { PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { SearchInput } from '@/components/url-filters';
import { UserActiveToggle, UserRoleSelect } from '@/features/users/components/user-row-controls';
import type { ManagedUser } from '@/features/users/service';
import { userService } from '@/features/users/server';
import { APP_LOCALE } from '@/lib/app';
import { can, requireUser } from '@/lib/auth';
import { ROLE_LABELS } from '@/lib/rbac';

export const metadata = { title: 'Pengguna' };

const querySchema = schemas.pagination.extend({ q: z.string().trim().max(100).optional() });
const roleOptions = Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }));

export default async function UsersPage({ searchParams }: PageProps<'/users'>) {
  const user = await requireUser();
  if (!can(user, 'user:manage')) return <Forbidden />;

  const params = await searchParams;
  const parsed = querySchema.safeParse(params);
  const result = await userService.list(user, parsed.success ? parsed.data : querySchema.parse({}));

  const columns: Column<ManagedUser>[] = [
    {
      header: 'Pengguna',
      cell: (u) => (
        <div>
          <p className="font-medium">{u.name ?? '—'}</p>
          <p className="text-xs text-muted-foreground">{u.email}</p>
        </div>
      ),
    },
    {
      header: 'Peran',
      cell: (u) => (
        <UserRoleSelect
          userId={u.id}
          role={u.role}
          roles={roleOptions}
          disabled={u.id === user.id}
        />
      ),
    },
    {
      header: 'Status',
      cell: (u) => (
        <Badge variant={u.isActive ? 'secondary' : 'destructive'}>
          {u.isActive ? 'Aktif' : 'Nonaktif'}
        </Badge>
      ),
    },
    { header: 'Bergabung', cell: (u) => formatDate(u.createdAt, APP_LOCALE) },
    {
      header: '',
      className: 'text-right',
      cell: (u) => (
        <UserActiveToggle userId={u.id} isActive={u.isActive} disabled={u.id === user.id} />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Pengguna"
        description="Pengguna baru terdaftar sebagai Member. Ubah peran di sini."
      />
      <div className="mb-4">
        <SearchInput placeholder="Cari nama atau email…" />
      </div>
      <DataTable columns={columns} rows={result.items} />
      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        total={result.total}
        searchParams={params}
      />
    </>
  );
}
