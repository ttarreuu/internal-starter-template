/**
 * Order confirmation / status. Guests reach it via the tokenized link (shown after checkout
 * and returned to by payment gateways); members via /account/orders.
 */
import { formatDate } from '@webscale/core/utils';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { money } from '@/features/catalog/components/price';
import { getOrderForViewer } from '@/features/orders/queries';
import { ORDER_STATUS_LABELS } from '@/features/orders/status';
import { getCurrentUser } from '@/lib/auth';
import { pageMetadata } from '@/lib/seo';
import { store } from '@/lib/store';

export const metadata = pageMetadata({ title: 'Pesanan', noindex: true });

export default async function OrderPage({ params, searchParams }: PageProps<'/orders/[number]'>) {
  const [{ number }, { token }, user] = await Promise.all([params, searchParams, getCurrentUser()]);
  const order = await getOrderForViewer(
    number,
    user,
    typeof token === 'string' ? token : undefined,
  );
  // Same response for "doesn't exist" and "not yours": don't reveal valid order numbers.
  if (!order) notFound();

  const pay = order.paymentData;
  const awaitingPayment = order.status === 'PENDING_PAYMENT';

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-sm text-muted-foreground">Pesanan</p>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{order.number}</h1>
        <Badge
          variant={
            awaitingPayment ? 'outline' : order.status === 'CANCELLED' ? 'destructive' : 'default'
          }
        >
          {ORDER_STATUS_LABELS[order.status]}
        </Badge>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        {formatDate(order.createdAt, store.locale, { dateStyle: 'long', timeStyle: 'short' })}
      </p>

      {awaitingPayment && pay && (
        <section className="mt-6 rounded-xl border border-primary/40 bg-primary/5 p-6">
          {pay.instructions && (
            <>
              <h2 className="font-semibold">{pay.instructions.title}</h2>
              <ul className="mt-3 space-y-1 text-sm">
                {pay.instructions.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </>
          )}
          {pay.redirectUrl && (
            <Button asChild className="mt-4">
              <a href={pay.redirectUrl}>Lanjutkan pembayaran</a>
            </Button>
          )}
          {pay.expiresAt && (
            <p className="mt-3 text-xs text-muted-foreground">
              Bayar sebelum{' '}
              {formatDate(pay.expiresAt, store.locale, { dateStyle: 'medium', timeStyle: 'short' })}
              .
            </p>
          )}
        </section>
      )}

      {order.trackingNumber && (
        <p className="mt-6 text-sm">
          Nomor resi: <span className="font-mono font-medium">{order.trackingNumber}</span>
        </p>
      )}

      <section className="mt-8">
        <h2 className="font-semibold">Rincian</h2>
        <ul className="mt-3 divide-y border-y text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-3">
              <span>
                {item.name} × {item.quantity}
              </span>
              <span className="tabular-nums">{money(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">{money(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Ongkos kirim</dt>
            <dd className="tabular-nums">
              {order.shippingCost ? money(order.shippingCost) : 'Gratis'}
            </dd>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">{money(order.total)}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-8 text-sm">
        <h2 className="font-semibold">Dikirim ke</h2>
        <p className="mt-2">
          {order.customerName} · {order.phone}
        </p>
        <p className="text-muted-foreground">
          {order.shippingAddress.address}, {order.shippingAddress.city},{' '}
          {order.shippingAddress.province} {order.shippingAddress.postalCode}
        </p>
      </section>

      {!user && (
        <p className="mt-8 rounded-md bg-muted p-3 text-xs text-muted-foreground">
          Simpan link halaman ini untuk memantau pesanan Anda.
        </p>
      )}
    </div>
  );
}
