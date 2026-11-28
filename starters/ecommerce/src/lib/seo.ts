/** Maps @webscale/core/seo PageMeta onto Next.js Metadata. Use in generateMetadata(). */
import { buildPageMeta, type PageMetaInput } from '@webscale/core/seo';
import type { Metadata } from 'next';
import { siteConfig } from '@/lib/store';

export function pageMetadata(input: PageMetaInput = {}): Metadata {
  const meta = buildPageMeta(siteConfig(), input);
  return {
    // Root layout applies the "| Store" template; pass the bare title.
    title: input.title ?? { absolute: meta.title },
    description: meta.description,
    alternates: { canonical: meta.canonical },
    robots: input.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      title: meta.openGraph.title,
      description: meta.openGraph.description,
      url: meta.openGraph.url,
      siteName: meta.openGraph.siteName,
      locale: meta.openGraph.locale,
      // Next's OpenGraph type has no "product"; product pages add Product JSON-LD instead.
      type: meta.openGraph.type === 'article' ? 'article' : 'website',
      images: meta.openGraph.image ? [meta.openGraph.image] : undefined,
    },
    twitter: { card: meta.twitter.card },
  };
}
