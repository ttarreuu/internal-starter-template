/** Maps @webscale/core/seo PageMeta onto Next.js Metadata. Every page exports `metadata` from this. */
import { buildPageMeta, type PageMetaInput } from '@webscale/core/seo';
import type { Metadata } from 'next';
import { site } from '@/config/site';

/** `path` is required: it becomes the canonical URL and og:url. */
export function pageMetadata(input: PageMetaInput & { path: string }): Metadata {
  const meta = buildPageMeta(site, input);
  return {
    // Root layout applies the "%s | Site" template; pass the bare title.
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
      type: meta.openGraph.type === 'article' ? 'article' : 'website',
      images: meta.openGraph.image ? [meta.openGraph.image] : undefined,
    },
    twitter: {
      card: meta.twitter.card,
      ...(meta.twitter.site ? { site: meta.twitter.site } : {}),
    },
  };
}

/** Indexable static routes for src/app/sitemap.ts. Add new pages here; `noindex` pages stay out. */
export const SITEMAP_PATHS = ['/', '/portfolio', '/contact'];
