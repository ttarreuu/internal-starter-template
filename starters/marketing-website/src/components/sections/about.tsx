import Image from 'next/image';
import { Section } from '@/components/ui/section';
import { cn } from '@/lib/utils';

export interface AboutProps {
  eyebrow?: string;
  title: string;
  paragraphs: string[];
  stats?: { value: string; label: string }[];
  image?: { src: string; alt: string };
}

export function About({ eyebrow, title, paragraphs, stats = [], image }: AboutProps) {
  return (
    <Section id="about">
      <div
        className={cn('grid items-center gap-12 lg:gap-16', image && 'lg:grid-cols-2')}
        data-reveal
      >
        {image && (
          <Image
            src={image.src}
            alt={image.alt}
            width={1200}
            height={900}
            sizes="(min-width: 1024px) 560px, 100vw"
            className="aspect-[4/3] w-full rounded-xl object-cover shadow-lg"
          />
        )}
        <div>
          {eyebrow && (
            <p className="mb-2 text-sm font-semibold tracking-wide text-primary uppercase">
              {eyebrow}
            </p>
          )}
          <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">
            {paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {stats.length > 0 && (
            <dl className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 [&>:last-child:nth-child(odd)]:col-span-2 sm:[&>:last-child:nth-child(odd)]:col-span-1">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="flex flex-col-reverse rounded-xl border border-border bg-card p-5 shadow-sm"
                >
                  <dt className="mt-1 text-sm text-muted-foreground">{s.label}</dt>
                  <dd className="text-3xl font-bold tracking-tight text-primary">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </Section>
  );
}
