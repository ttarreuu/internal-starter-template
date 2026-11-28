import { absoluteUrl } from '@webscale/core/seo';
import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/store';

export default function robots(): MetadataRoute.Robots {
  const site = siteConfig();
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/account', '/cart', '/checkout', '/orders', '/api'],
    },
    sitemap: absoluteUrl(site, '/sitemap.xml'),
  };
}
