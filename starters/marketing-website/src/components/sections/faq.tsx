/** Accessible without JS (<details>). Pair with faqJsonLd() in the page's <JsonLd>. */
import { Icon } from '@/components/ui/icon';
import { Section, type SectionHeading } from '@/components/ui/section';

export interface FaqProps extends SectionHeading {
  title: string;
  items: { question: string; answer: string }[];
}

export function Faq({ items, ...heading }: FaqProps) {
  return (
    <Section id="faq" muted {...heading}>
      <div
        className="mx-auto max-w-3xl divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
        data-reveal
      >
        {items.map((item) => (
          <details key={item.question} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-medium transition-colors hover:bg-accent/50 sm:p-6 [&::-webkit-details-marker]:hidden">
              {item.question}
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-open:rotate-45">
                <Icon name="plus" className="size-4" />
              </span>
            </summary>
            <p className="px-5 pb-6 leading-relaxed text-muted-foreground sm:px-6">{item.answer}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
