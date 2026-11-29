import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Section, type SectionHeading } from '@/components/ui/section';
import { revealDelay } from '@/lib/utils';

export interface PortfolioItem {
  href: string;
  title: string;
  summary: string;
  cover: string;
  tags: string[];
}

export interface PortfolioProps extends SectionHeading {
  id?: string;
  items: PortfolioItem[];
  /** Shows a "see all" button linking here. */
  moreHref?: string;
}

export function Portfolio({ items, moreHref, id = 'portfolio', ...heading }: PortfolioProps) {
  return (
    <Section id={id} {...heading}>
      <ul className="grid gap-8 md:grid-cols-2">
        {items.map((item, i) => (
          <li key={item.href} data-reveal style={revealDelay((i % 2) * 100)}>
            <Link
              href={item.href}
              className="group block h-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow duration-300 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <div className="overflow-hidden">
                <Image
                  src={item.cover}
                  alt=""
                  width={1200}
                  height={800}
                  sizes="(min-width: 768px) 540px, 100vw"
                  className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <ul className="mb-3 flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full bg-secondary px-2.5 py-0.5 text-xs text-secondary-foreground"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
                <h3 className="text-xl font-semibold transition-colors group-hover:text-primary">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.summary}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  Lihat proyek
                  <Icon
                    name="arrow-right"
                    className="size-4 transition-transform group-hover:translate-x-1"
                  />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {moreHref && (
        <div className="mt-10 text-center">
          <Button href={moreHref} variant="secondary">
            Lihat semua proyek
          </Button>
        </div>
      )}
    </Section>
  );
}
