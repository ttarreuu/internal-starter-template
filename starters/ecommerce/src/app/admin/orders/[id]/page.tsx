import { formatDate } from '@webscale/core/utils';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { Forbidden } from '@/components/forbidden';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { money } from '@/features/catalog/components/price';
import { OrderAdminControls } from '@/features/orders/components/order-admin-controls';
import { getOrderForAdmin } from '@/features/orders/queries';
import { ORDER_STATUS_LABELS } from '@/features/orders/status';
import { payments } from '@/lib/payments';
import { can, requireUser } from '@/lib/auth';
import { store } from '@/lib/store';

export const metadata = { title: 'Detail pesanan' };

export default async function AdminOrderPage({ params }: PageProps<'/admin/orders/[id]'>) {
  // Layouts don't protect pages in the App Router: every admin page checks its own permission.
  if (!can(await requireUser(), 'order:read')) return <Forbidden />;
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const order = await getOrderForAdmin(id);
  if (!order) notFound();

  const address = order.shippingAddress;
  const providerLabel =
    payments.list().find((p) => p.name === order.paymentProvider)?.label ?? order.paymentProvider;

  return (
    <>
      <Link href="/admin/orders" className="text-sm text-muted-foreground hover:text-foreground">
        ← Pesanan
      </Link>
      <PageHeader
        title={order.number}
        description={formatDate(order.createdAt, store.locale, {
          dateStyle: 'long',
          timeStyle: 'short',
        })}
        actions={<Badge>{ORDER_STATUS_LABELS[order.status]}</Badge>}
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <Card>
          <CardHeader>
            <CardTitle>Item</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y text-sm">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 py-2">
                  <span>
                    {item.name} × {item.quantity}
                    {item.sku && (
                      <span className="ml-2 text-xs text-muted-foreground">{item.sku}</span>
                    )}
                  </span>
                  <span className="tabular-nums">{money(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1 border-t pt-4 text-sm">
              <div className="flex justify-between">
                <dt>Ongkos kirim</dt>
                <dd className="tabular-nums">{money(order.shippingCost)}</dd>
              </div>
              <div className="flex justify-between font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{money(order.total)}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <div className="grid h-fit gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Aksi</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderAdminControls orderId={order.id} status={order.status} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Pelanggan & pengiriman</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-medium">{order.customerName}</p>
              <p>
                {order.email} · {order.phone}
              </p>
              <p className="text-muted-foreground">
                {address.address}, {address.city}, {address.province} {address.postalCode}
              </p>
              {address.notes && <p className="text-muted-foreground">Catatan: {address.notes}</p>}
              {order.trackingNumber && <p>Resi: {order.trackingNumber}</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Pembayaran</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p>{providerLabel}</p>
              {order.paymentRef && <p className="text-muted-foreground">Ref: {order.paymentRef}</p>}
              {order.paidAt && (
                <p className="text-muted-foreground">
                  Dibayar{' '}
                  {formatDate(order.paidAt, store.locale, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
