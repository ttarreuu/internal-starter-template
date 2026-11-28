import { formatMoney } from '@webscale/core/utils';
import { cn } from 'cn';
import { store } from '@/lib/store';

export const money = (amount: number) => formatMoney(amount, store.currency, store.locale);

export function Price({
  price,
  compareAtPrice,
  className,
}: {
  price: number;
  compareAtPrice?: number | null;
  className?: string;
}) {
  const onSale = compareAtPrice != null && compareAtPrice > price;
  return (
    <span className={cn('flex flex-wrap items-baseline gap-2', className)}>
      <span className={cn('font-semibold', onSale && 'text-destructive')}>{money(price)}</span>
      {onSale && (
        <>
          <s className="text-sm text-muted-foreground">{money(compareAtPrice)}</s>
          <span className="text-xs font-medium text-destructive">
            -{Math.round((1 - price / compareAtPrice) * 100)}%
          </span>
        </>
      )}
    </span>
  );
}
