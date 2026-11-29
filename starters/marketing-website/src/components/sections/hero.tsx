import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils';

export interface HeroProps {
  eyebrow?: string;
  title: string;
  /** Optional words appended to the title in the brand color, e.g. "siap dipakai". */
  highlight?: string;
  subtitle: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  /** Short reassurance points under the buttons (only real ones). */
  highlights?: string[];
  image?: { src: string; alt: string };
}

export function Hero({
  eyebrow,
  title,
  highlight,
  subtitle,
  primaryCta,
  secondaryCta,
  highlights = [],
  image,
}: HeroProps) {
  return (
    <section className="relative isolate overflow-hidden">
      {/* Decorative background: brand-tinted glow + faded dot grid. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-48 left-1/2 size-[40rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl lg:left-[65%]" />
        <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_75%)] bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:24px_24px]" />
      </div>

      <div
        className={cn(
          'mx-auto grid max-w-6xl items-center gap-12 px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-28 lg:gap-16',
          image && 'lg:grid-cols-2',
        )}
      >
        <div className={cn(!image && 'mx-auto max-w-3xl text-center')}>
          {eyebrow && (
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              {eyebrow}
            </p>
          )}
          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            {title}
            {highlight && (
              <>
                {' '}
                <span className="text-primary">{highlight}</span>
              </>
            )}
          </h1>
          <p
            className={cn(
              'mt-6 max-w-xl text-lg text-pretty text-muted-foreground',
              !image && 'mx-auto',
            )}
          >
            {subtitle}
          </p>
          <div
            className={cn(
              'mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap',
              !image && 'sm:justify-center',
            )}
          >
            <Button href={primaryCta.href} size="lg">
              {primaryCta.label}
              <Icon name="arrow-right" className="size-4" />
            </Button>
            {secondaryCta && (
              <Button href={secondaryCta.href} size="lg" variant="secondary">
                {secondaryCta.label}
              </Button>
            )}
          </div>
          {highlights.length > 0 && (
            <ul
              className={cn(
                'mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground',
                !image && 'justify-center',
              )}
            >
              {highlights.map((h) => (
                <li key={h} className="flex items-center gap-2">
                  <Icon name="check" className="size-4 text-primary" />
                  {h}
                </li>
              ))}
            </ul>
          )}
        </div>

        {image && (
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-3 -z-10 rounded-[calc(var(--radius)+12px)] bg-linear-to-tr from-primary/25 via-primary/5 to-transparent sm:-inset-4"
            />
            <Image
              src={image.src}
              alt={image.alt}
              width={1200}
              height={900}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="aspect-[4/3] w-full rounded-xl border border-border object-cover shadow-xl"
              priority
            />
          </div>
        )}
      </div>
    </section>
  );
}
