import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getCart } from '@/features/cart/cart';
import { CartLineControls } from '@/features/cart/components/cart-line-controls';
import { remainingForFreeShipping } from '@/features/cart/pricing';
import { money } from '@/features/catalog/components/price';
import { ProductImage } from '@/features/catalog/components/product-image';
import { pageMetadata } from '@/lib/seo';
import { store } from '@/lib/store';

export const metadata = pageMetadata({ title: 'Keranjang', path: '/cart', noindex: true });

export default async function CartPage() {
  const { lines, totals } = await getCart();

  if (lines.length === 0) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-2xl font-semibold">Keranjang masih kosong</h1>
        <Button asChild className="mt-6">
          <Link href="/products">Mulai belanja</Link>
        </Button>
      </div>
    );
  }

  const problems = lines.filter((l) => !l.isActive || l.quantity > l.stock);
  const freeShippingGap = remainingForFreeShipping(totals.subtotal, store.shipping);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight">Keranjang</h1>
        <ul className="mt-6 divide-y border-y">
          {lines.map((line) => (
            <li key={line.productId} className="flex gap-4 py-4">
              <ProductImage
                src={line.imageUrl}
                alt={line.name}
                className="size-20 shrink-0 rounded-md"
              />
              <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <Link href={`/products/${line.slug}`} className="font-medium hover:underline">
                    {line.name}
                  </Link>
                  <p className="text-sm text-muted-foreground">{money(line.unitPrice)}</p>
                  {!line.isActive && (
                    <p className="text-sm text-destructive">Tidak tersedia lagi</p>
                  )}
                  {line.isActive && line.quantity > line.stock && (
                    <p className="text-sm text-destructive">Stok tersisa {line.stock}</p>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <CartLineControls
                    productId={line.productId}
                    quantity={line.quantity}
                    max={Math.min(line.stock, store.maxQuantityPerItem)}
                  />
                  <span className="w-28 text-right font-medium tabular-nums">
                    {money(line.lineTotal)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <aside className="h-fit rounded-xl border p-6">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal ({totals.itemCount} item)</dt>
            <dd className="tabular-nums">{money(totals.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Ongkos kirim</dt>
            <dd className="tabular-nums">
              {totals.shippingCost ? money(totals.shippingCost) : 'Gratis'}
            </dd>
          </div>
          <div className="flex justify-between border-t pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">{money(totals.total)}</dd>
          </div>
        </dl>
        {freeShippingGap !== null && (
          <p className="mt-3 text-xs text-muted-foreground">
            Belanja {money(freeShippingGap)} lagi untuk gratis ongkir.
          </p>
        )}
        {problems.length > 0 ? (
          <p className="mt-4 text-sm text-destructive">
            Perbaiki item yang ditandai sebelum checkout.
          </p>
        ) : (
          <Button asChild className="mt-6 w-full" size="lg">
            <Link href="/checkout">Checkout</Link>
          </Button>
        )}
      </aside>
    </div>
  );
}
