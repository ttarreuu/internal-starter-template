/** Page section with consistent spacing, container width and optional heading block. */
import { cn } from '@/lib/utils';

export interface SectionHeading {
  eyebrow?: string;
  title?: string;
  description?: string;
}

export interface SectionProps extends SectionHeading {
  id?: string;
  /** Muted background for alternating sections. */
  muted?: boolean;
  align?: 'left' | 'center';
  className?: string;
  children?: React.ReactNode;
}

export function Section({
  id,
  eyebrow,
  title,
  description,
  muted = false,
  align = 'center',
  className,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn('scroll-mt-20 py-16 sm:py-24', muted && 'bg-muted/50', className)}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {(eyebrow || title || description) && (
          <header
            className={cn('mb-12 max-w-2xl sm:mb-16', align === 'center' && 'mx-auto text-center')}
            data-reveal
          >
            {eyebrow && (
              <p className="mb-2 text-sm font-semibold tracking-wide text-primary uppercase">
                {eyebrow}
              </p>
            )}
            {title && (
              <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p>
            )}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
