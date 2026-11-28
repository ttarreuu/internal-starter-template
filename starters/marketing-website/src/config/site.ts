/**
 * Customer-specific site settings. First file to edit for a new project.
 * Page content (services, portfolio, FAQ, …) lives in src/content/.
 */
import type { SiteConfig } from '@webscale/core/seo';

export const site: SiteConfig = {
  name: 'Nusantara Studio',
  url: import.meta.env.SITE,
  description: 'Jasa desain interior untuk rumah, kantor, dan ruang usaha di Jakarta.',
  locale: 'id-ID',
  // Add public/og.png (1200x630) and uncomment:
  // defaultOgImage: '/og.png',
};

/** Logo in public/ (e.g. '/images/logo.svg'). null shows the site name as text. */
export const logo: { src: string; alt?: string } | null = null;

export const navigation = [
  { label: 'Tentang', href: '/#about' },
  { label: 'Layanan', href: '/#services' },
  { label: 'Portofolio', href: '/portfolio' },
  { label: 'Harga', href: '/#pricing' },
  { label: 'FAQ', href: '/#faq' },
];

export const primaryCta = { label: 'Konsultasi Gratis', href: '/contact' };

export const contact = {
  email: 'halo@example.co.id',
  phone: '+62 812-3456-7890',
  /** Digits only, used for the WhatsApp link. */
  whatsapp: '6281234567890',
  address: 'Jl. Contoh No. 1, Jakarta Selatan',
};

/** Floating WhatsApp button on every page (uses contact.whatsapp). null hides it. */
export const floatingWhatsApp: { message?: string } | null = {
  message: 'Halo, saya ingin konsultasi.',
};

export const socials: { label: string; href: string }[] = [
  { label: 'Instagram', href: 'https://instagram.com/' },
  { label: 'LinkedIn', href: 'https://linkedin.com/' },
];
