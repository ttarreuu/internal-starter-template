import { describe, expect, it } from 'vitest';
import { absoluteUrl, buildPageMeta, faqJsonLd, serializeJsonLd, type SiteConfig } from '.';

const site: SiteConfig = {
  name: 'Kopi Nusantara',
  url: 'https://kopinusantara.co.id/',
  description: 'Specialty coffee from Indonesia',
  locale: 'id-ID',
  defaultOgImage: '/og.png',
};

describe('absoluteUrl', () => {
  it('joins origin and path without double slashes', () => {
    expect(absoluteUrl(site, '/menu')).toBe('https://kopinusantara.co.id/menu');
    expect(absoluteUrl(site, 'menu')).toBe('https://kopinusantara.co.id/menu');
    expect(absoluteUrl(site, 'https://cdn.x/a.png')).toBe('https://cdn.x/a.png');
  });
});

describe('buildPageMeta', () => {
  it('uses site defaults on the home page', () => {
    const meta = buildPageMeta(site);
    expect(meta.title).toBe('Kopi Nusantara');
    expect(meta.canonical).toBe('https://kopinusantara.co.id/');
    expect(meta.openGraph.image).toBe('https://kopinusantara.co.id/og.png');
    expect(meta.openGraph.locale).toBe('id_ID');
    expect(meta.twitter.card).toBe('summary_large_image');
  });

  it('builds page-specific metadata', () => {
    const meta = buildPageMeta(site, { title: 'Menu', path: '/menu', noindex: true });
    expect(meta.title).toBe('Menu | Kopi Nusantara');
    expect(meta.canonical).toBe('https://kopinusantara.co.id/menu');
    expect(meta.robots).toBe('noindex, nofollow');
  });
});

describe('JSON-LD', () => {
  it('escapes < to prevent script injection', () => {
    const json = serializeJsonLd(faqJsonLd([{ question: '</script>', answer: 'a' }]));
    expect(json).not.toContain('</script>');
  });
});
