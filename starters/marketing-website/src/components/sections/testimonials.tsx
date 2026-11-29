import Image from 'next/image';
import { Icon } from '@/components/ui/icon';
import { Section, type SectionHeading } from '@/components/ui/section';
import { revealDelay } from '@/lib/utils';

export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  role?: string;
  company?: string;
  avatar?: string;
}

export interface TestimonialsProps extends SectionHeading {
  title: string;
  items: Testimonial[];
}

const byline = (t: Testimonial) => [t.role, t.company].filter(Boolean).join(', ');

export function Testimonials({ items, ...heading }: TestimonialsProps) {
  return (
    <Section id="testimonials" muted {...heading}>
      <ul className="grid gap-6 md:grid-cols-3">
        {items.map((t, i) => (
          <li key={t.id} data-reveal style={revealDelay(i * 100)}>
            <figure className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <Icon name="quote" className="mb-4 size-8 text-primary/30" />
              <blockquote className="flex-1 leading-relaxed text-pretty">{t.quote}</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-6">
                {t.avatar ? (
                  <Image
                    src={t.avatar}
                    alt=""
                    width={40}
                    height={40}
                    className="size-10 rounded-full object-cover"
                  />
                ) : (
                  <span
                    className="flex size-10 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary"
                    aria-hidden="true"
                  >
                    {t.name.charAt(0)}
                  </span>
                )}
                <span>
                  <span className="block text-sm font-semibold">{t.name}</span>
                  {byline(t) && (
                    <span className="block text-xs text-muted-foreground">{byline(t)}</span>
                  )}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
