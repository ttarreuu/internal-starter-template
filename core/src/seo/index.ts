/**
 * Framework-agnostic SEO helpers. Starters map `PageMeta` onto their own
 * head API (Astro <Seo> component, Next.js `Metadata`).
 */

export interface SiteConfig {
  name: string;
  /** Absolute origin without trailing slash, e.g. https://example.co.id */
  url: string;
  description: string;
  /** BCP 47 locale, e.g. id-ID or en-US */
  locale: string;
  /** Path or absolute URL of the default Open Graph image (1200x630). */
  defaultOgImage?: string;
  twitterHandle?: string;
}

export interface PageMetaInput {
  title?: string;
  description?: string;
  /** Path relative to site root, e.g. /services */
  path?: string;
  image?: string;
  type?: 'website' | 'article' | 'product';
  noindex?: boolean;
}

export interface PageMeta {
  title: string;
  description: string;
  canonical: string;
  robots: string;
  openGraph: {
    title: string;
    description: string;
    url: string;
    siteName: string;
    locale: string;
    type: 'website' | 'article' | 'product';
    image?: string;
  };
  twitter: { card: 'summary' | 'summary_large_image'; site?: string };
}

export function absoluteUrl(site: Pick<SiteConfig, 'url'>, pathOrUrl = '/'): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const origin = site.url.replace(/\/+$/, '');
  const path = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${origin}${path}`;
}

/** Builds complete page metadata. Title becomes "Page | Site"; the home page uses the site name. */
export function buildPageMeta(site: SiteConfig, input: PageMetaInput = {}): PageMeta {
  const title = input.title ? `${input.title} | ${site.name}` : site.name;
  const description = input.description ?? site.description;
  const canonical = absoluteUrl(site, input.path ?? '/');
  const imageSource = input.image ?? site.defaultOgImage;
  const image = imageSource ? absoluteUrl(site, imageSource) : undefined;

  return {
    title,
    description,
    canonical,
    robots: input.noindex ? 'noindex, nofollow' : 'index, follow',
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: site.name,
      locale: site.locale.replace('-', '_'),
      type: input.type ?? 'website',
      ...(image ? { image } : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      ...(site.twitterHandle ? { site: site.twitterHandle } : {}),
    },
  };
}

// ---------- JSON-LD (schema.org) ----------

type JsonLd = Record<string, unknown>;

export function organizationJsonLd(
  site: SiteConfig,
  extra: { logo?: string; sameAs?: string[]; telephone?: string; email?: string } = {},
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    url: site.url,
    ...(extra.logo ? { logo: absoluteUrl(site, extra.logo) } : {}),
    ...(extra.sameAs?.length ? { sameAs: extra.sameAs } : {}),
    ...(extra.telephone ? { telephone: extra.telephone } : {}),
    ...(extra.email ? { email: extra.email } : {}),
  };
}

export function breadcrumbJsonLd(
  site: SiteConfig,
  items: { name: string; path: string }[],
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(site, item.path),
    })),
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

export function productJsonLd(
  site: SiteConfig,
  product: {
    name: string;
    description?: string;
    path: string;
    images?: string[];
    sku?: string;
    /** Price in major units as a string, e.g. "150000" */
    price: string;
    currency: string;
    inStock: boolean;
  },
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    ...(product.description ? { description: product.description } : {}),
    ...(product.sku ? { sku: product.sku } : {}),
    ...(product.images?.length ? { image: product.images.map((i) => absoluteUrl(site, i)) } : {}),
    offers: {
      '@type': 'Offer',
      url: absoluteUrl(site, product.path),
      price: product.price,
      priceCurrency: product.currency,
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };
}

/** Serializes JSON-LD safely for a <script type="application/ld+json"> tag. */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
