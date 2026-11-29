import { Icon, isIconName } from '@/components/ui/icon';
import { Section, type SectionHeading } from '@/components/ui/section';
import { revealDelay } from '@/lib/utils';

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon?: string;
}

export interface ServicesProps extends SectionHeading {
  title: string;
  items: ServiceItem[];
}

export function Services({ items, ...heading }: ServicesProps) {
  return (
    <Section id="services" muted {...heading}>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, i) => (
          <li key={item.id} data-reveal style={revealDelay(i * 75)}>
            <div className="h-full rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
              {item.icon && (
                <div
                  className="mb-5 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-2xl text-primary"
                  aria-hidden="true"
                >
                  {isIconName(item.icon) ? <Icon name={item.icon} className="size-6" /> : item.icon}
                </div>
              )}
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
