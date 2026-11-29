import { absoluteUrl } from '@webscale/core/seo';
import type { MetadataRoute } from 'next';
import { site } from '@/config/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/'] },
    sitemap: absoluteUrl(site, '/sitemap.xml'),
  };
}
