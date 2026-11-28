import Link from 'next/link';
import { Forbidden } from '@/components/forbidden';
import { can, requireUser } from '@/lib/auth';
import { PageHeader } from '@/components/page-header';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { money } from '@/features/catalog/components/price';
import { db } from '@/lib/db';

export const metadata = { title: 'Admin' };

const LOW_STOCK = 5;

export default async function AdminHome() {
  // Layouts don't protect pages in the App Router: every admin page checks its own permission.
  if (!can(await requireUser(), 'admin:access')) return <Forbidden />;
  const startOfToday = new Date(new Date().toDateString());
  const [pendingPayment, toProcess, lowStock, todaySales] = await db.$transaction([
    db.order.count({ where: { status: 'PENDING_PAYMENT' } }),
    db.order.count({ where: { status: { in: ['PAID', 'PROCESSING'] } } }),
    db.product.count({ where: { isActive: true, stock: { lte: LOW_STOCK } } }),
    db.order.aggregate({
      _sum: { total: true },
      where: { paidAt: { gte: startOfToday }, status: { not: 'CANCELLED' } },
    }),
  ]);

  const cards = [
    {
      label: 'Menunggu pembayaran',
      value: pendingPayment,
      href: '/admin/orders?status=PENDING_PAYMENT',
    },
    { label: 'Perlu diproses', value: toProcess, href: '/admin/orders?status=PAID' },
    { label: `Stok ≤ ${LOW_STOCK}`, value: lowStock, href: '/admin/products' },
    {
      label: 'Penjualan hari ini',
      value: money(todaySales._sum.total ?? 0),
      href: '/admin/orders',
    },
  ];

  return (
    <>
      <PageHeader title="Ringkasan" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href}>
            <Card className="transition-colors hover:border-primary">
              <CardHeader>
                <CardDescription>{c.label}</CardDescription>
                <CardTitle className="text-2xl tabular-nums">{c.value}</CardTitle>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
