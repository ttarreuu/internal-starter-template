import { schemas } from '@webscale/core/validation';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { z } from 'zod';
import { DataTable } from '@/components/data-table';
import { PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/url-filters';
import { listProductsForAdmin } from '@/features/catalog/admin';
import { money } from '@/features/catalog/components/price';
import { requireUser } from '@/lib/auth';

export const metadata = { title: 'Produk' };

const querySchema = schemas.pagination.extend({ q: z.string().trim().max(100).optional() });

export default async function AdminProductsPage({ searchParams }: PageProps<'/admin/products'>) {
  const user = await requireUser();
  const params = await searchParams;
  const parsed = querySchema.safeParse(params);
  const result = await listProductsForAdmin(
    user,
    parsed.success ? parsed.data : querySchema.parse({}),
  );

  return (
    <>
      <PageHeader
        title="Produk"
        actions={
          <Button asChild>
            <Link href="/admin/products/new">
              <Plus /> Produk baru
            </Link>
          </Button>
        }
      />
      <div className="mb-4">
        <SearchInput placeholder="Cari nama atau SKU…" />
      </div>
      <DataTable
        rows={result.items}
        empty="Belum ada produk."
        columns={[
          {
            header: 'Produk',
            cell: (p) => (
              <Link href={`/admin/products/${p.id}/edit`} className="font-medium hover:underline">
                {p.name}
              </Link>
            ),
          },
          { header: 'Kategori', cell: (p) => p.category?.name ?? '—' },
          { header: 'Harga', className: 'text-right tabular-nums', cell: (p) => money(p.price) },
          {
            header: 'Stok',
            className: 'text-right tabular-nums',
            cell: (p) => (
              <span className={p.stock <= 5 ? 'font-medium text-destructive' : undefined}>
                {p.stock}
              </span>
            ),
          },
          {
            header: 'Status',
            cell: (p) => (
              <Badge variant={p.isActive ? 'secondary' : 'outline'}>
                {p.isActive ? 'Tampil' : 'Disembunyikan'}
              </Badge>
            ),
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
