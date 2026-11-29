import { absoluteUrl } from '@webscale/core/seo';
import type { MetadataRoute } from 'next';
import { site } from '@/config/site';
import { getProjects } from '@/lib/content';
import { SITEMAP_PATHS } from '@/lib/seo';

// Generated at build time (static). Pages with `noindex` (thank-you, 404) are left out.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  return [
    ...SITEMAP_PATHS.map((path) => ({ url: absoluteUrl(site, path) })),
    ...projects.map((p) => ({
      url: absoluteUrl(site, `/portfolio/${p.id}`),
      lastModified: p.date,
    })),
  ];
}
