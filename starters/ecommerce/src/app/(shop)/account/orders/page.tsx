import { formatDate } from '@webscale/core/utils';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { money } from '@/features/catalog/components/price';
import { listOrdersForCustomer } from '@/features/orders/queries';
import { ORDER_STATUS_LABELS } from '@/features/orders/status';
import { requireUser } from '@/lib/auth';
import { pageMetadata } from '@/lib/seo';
import { store } from '@/lib/store';

export const metadata = pageMetadata({ title: 'Pesanan saya', noindex: true });

export default async function AccountOrdersPage() {
  const user = await requireUser('/account/orders');
  const orders = await listOrdersForCustomer(user);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Pesanan saya</h1>
        <form action="/auth/signout" method="post">
          <Button variant="ghost" size="sm" type="submit">
            Keluar
          </Button>
        </form>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
      {orders.length === 0 ? (
        <p className="mt-10 text-muted-foreground">Belum ada pesanan.</p>
      ) : (
        <ul className="mt-6 divide-y rounded-xl border">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/orders/${o.number}`}
                className="flex items-center justify-between gap-4 p-4 hover:bg-muted/50"
              >
                <div>
                  <p className="font-medium">{o.number}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(o.createdAt, store.locale)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline">{ORDER_STATUS_LABELS[o.status]}</Badge>
                  <span className="w-28 text-right tabular-nums">{money(o.total)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
