import { Button } from '@/components/ui/button';

export interface CtaProps {
  title: string;
  description?: string;
  cta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
}

export function Cta({ title, description, cta, secondaryCta }: CtaProps) {
  return (
    <section className="px-4 py-16 sm:px-6 sm:py-24">
      <div
        className="relative isolate mx-auto max-w-5xl overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground shadow-xl sm:px-12 sm:py-20"
        data-reveal
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-24 -right-24 size-72 rounded-full bg-primary-foreground/10 blur-2xl" />
          <div className="absolute -bottom-32 -left-16 size-80 rounded-full bg-primary-foreground/10 blur-3xl" />
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
        {description && <p className="mx-auto mt-4 max-w-2xl text-lg opacity-90">{description}</p>}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
          <Button href={cta.href} size="lg" variant="inverse">
            {cta.label}
          </Button>
          {secondaryCta && (
            <Button href={secondaryCta.href} size="lg" variant="inverse-ghost">
              {secondaryCta.label}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
