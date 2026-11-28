import { redirect } from 'next/navigation';
import { getCart } from '@/features/cart/cart';
import { money } from '@/features/catalog/components/price';
import { CheckoutForm } from '@/features/orders/components/checkout-form';
import { getCurrentUser } from '@/lib/auth';
import { payments } from '@/lib/payments';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ title: 'Checkout', path: '/checkout', noindex: true });

export default async function CheckoutPage() {
  const [{ lines, totals }, user] = await Promise.all([getCart(), getCurrentUser()]);
  if (lines.length === 0) redirect('/cart');

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
      <section>
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">Checkout</h1>
        <CheckoutForm
          defaults={{
            customerName: user?.name ?? undefined,
            email: user?.email,
            phone: user?.phone ?? undefined,
          }}
          providers={payments.list().map((p) => ({ name: p.name, label: p.label }))}
        />
      </section>
      <aside className="h-fit rounded-xl border p-6 text-sm">
        <h2 className="font-semibold">Ringkasan</h2>
        <ul className="mt-4 space-y-2">
          {lines.map((l) => (
            <li key={l.productId} className="flex justify-between gap-4">
              <span>
                {l.name} × {l.quantity}
              </span>
              <span className="tabular-nums">{money(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t pt-4">
          <div className="flex justify-between">
            <dt>Ongkos kirim</dt>
            <dd className="tabular-nums">
              {totals.shippingCost ? money(totals.shippingCost) : 'Gratis'}
            </dd>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">{money(totals.total)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-xs text-muted-foreground">
          Harga dan stok dicek ulang saat pesanan dibuat.
        </p>
      </aside>
    </div>
  );
}
