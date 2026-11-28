import { absoluteUrl } from '@webscale/core/seo';
import type { MetadataRoute } from 'next';
import { listCategories, listSitemapProducts } from '@/features/catalog/queries';
import { siteConfig } from '@/lib/store';

// Built per request so new products appear without a redeploy. Add `revalidate` to cache it.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = siteConfig();
  const [products, categories] = await Promise.all([listSitemapProducts(), listCategories()]);
  return [
    { url: absoluteUrl(site, '/'), changeFrequency: 'daily', priority: 1 },
    { url: absoluteUrl(site, '/products'), changeFrequency: 'daily', priority: 0.8 },
    ...categories.map((c) => ({
      url: absoluteUrl(site, `/products?category=${c.slug}`),
      changeFrequency: 'weekly' as const,
    })),
    ...products.map((p) => ({
      url: absoluteUrl(site, `/products/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: 'weekly' as const,
    })),
  ];
}
