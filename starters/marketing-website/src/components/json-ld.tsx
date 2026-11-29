import { serializeJsonLd } from '@webscale/core/seo';

/** Structured data (schema.org). Organization is in the root layout; pages add FAQ, breadcrumbs, … */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
