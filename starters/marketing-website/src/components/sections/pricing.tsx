import { formatMoney } from '@webscale/core/utils';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Section, type SectionHeading } from '@/components/ui/section';
import { cn, revealDelay } from '@/lib/utils';

export interface PricingPlan {
  id: string;
  name: string;
  description?: string;
  /** Integer minor units. Omit and set priceLabel for "contact us" plans. */
  price?: number;
  priceLabel?: string;
  period?: string;
  features: string[];
  cta: { label: string; href: string };
  highlighted?: boolean;
}

export interface PricingProps extends SectionHeading {
  title: string;
  plans: PricingPlan[];
  currency?: string;
  locale?: string;
  /** Badge on the highlighted plan. */
  highlightLabel?: string;
}

export function Pricing({
  plans,
  currency = 'IDR',
  locale = 'id-ID',
  highlightLabel = 'Paling populer',
  ...heading
}: PricingProps) {
  return (
    <Section id="pricing" {...heading}>
      <ul className="mx-auto grid max-w-md items-stretch gap-6 lg:max-w-none lg:grid-cols-3">
        {plans.map((plan, i) => (
          <li key={plan.id} data-reveal style={revealDelay(i * 100)}>
            <div
              className={cn(
                'relative flex h-full flex-col rounded-2xl border bg-card p-8',
                plan.highlighted
                  ? 'border-primary shadow-xl ring-1 ring-primary'
                  : 'border-border shadow-sm',
              )}
            >
              {plan.highlighted && (
                <span className="absolute -top-3 left-8 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                  {highlightLabel}
                </span>
              )}
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              {plan.description && (
                <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
              )}
              <p className="mt-6 flex flex-wrap items-baseline gap-x-1.5">
                <span className="text-3xl font-bold whitespace-nowrap">
                  {plan.price !== undefined
                    ? formatMoney(plan.price, currency, locale)
                    : plan.priceLabel}
                </span>
                {plan.period && (
                  <span className="text-sm whitespace-nowrap text-muted-foreground">{plan.period}</span>
                )}
              </p>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Icon name="check" className="mt-0.5 size-4 shrink-0 text-primary" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                href={plan.cta.href}
                variant={plan.highlighted ? 'primary' : 'secondary'}
                className="mt-8 w-full"
              >
                {plan.cta.label}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
