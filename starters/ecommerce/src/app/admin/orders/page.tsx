import { formatDate } from '@webscale/core/utils';
import Link from 'next/link';
import { DataTable } from '@/components/data-table';
import { Forbidden } from '@/components/forbidden';
import { PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { SearchInput, SelectFilter } from '@/components/url-filters';
import { money } from '@/features/catalog/components/price';
import { listOrdersForAdmin } from '@/features/orders/queries';
import { orderQuerySchema } from '@/features/orders/schema';
import { ORDER_STATUS_LABELS } from '@/features/orders/status';
import { can, requireUser } from '@/lib/auth';
import { store } from '@/lib/store';

export const metadata = { title: 'Pesanan' };

export default async function AdminOrdersPage({ searchParams }: PageProps<'/admin/orders'>) {
  // Layouts don't protect pages in the App Router: every admin page checks its own permission.
  if (!can(await requireUser(), 'order:read')) return <Forbidden />;
  const params = await searchParams;
  const parsed = orderQuerySchema.safeParse(params);
  const result = await listOrdersForAdmin(
    parsed.success ? parsed.data : orderQuerySchema.parse({}),
  );

  return (
    <>
      <PageHeader title="Pesanan" />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <SearchInput placeholder="No. pesanan, nama, email…" />
        <SelectFilter
          param="status"
          allLabel="Semua status"
          options={Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
        />
      </div>
      <DataTable
        rows={result.items}
        empty="Belum ada pesanan."
        columns={[
          {
            header: 'Pesanan',
            cell: (o) => (
              <Link href={`/admin/orders/${o.id}`} className="font-medium hover:underline">
                {o.number}
              </Link>
            ),
          },
          {
            header: 'Tanggal',
            cell: (o) =>
              formatDate(o.createdAt, store.locale, { dateStyle: 'short', timeStyle: 'short' }),
          },
          { header: 'Pelanggan', cell: (o) => o.customerName },
          {
            header: 'Status',
            cell: (o) => <Badge variant="outline">{ORDER_STATUS_LABELS[o.status]}</Badge>,
          },
          { header: 'Total', className: 'text-right tabular-nums', cell: (o) => money(o.total) },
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
