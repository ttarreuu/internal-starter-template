import { organizationJsonLd } from '@webscale/core/seo';
import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import { JsonLd } from '@/components/json-ld';
import { RevealOnScroll } from '@/components/reveal-on-scroll';
import { Footer } from '@/components/sections/footer';
import { Navbar } from '@/components/sections/navbar';
import { WhatsAppButton } from '@/components/ui/whatsapp-button';
import { contact, floatingWhatsApp, site, socials } from '@/config/site';
import './globals.css';

// Feeds the --font-sans-family token in @webscale/core/theme.css. Swap for the customer's font.
const font = Geist({ subsets: ['latin'], variable: '--font-sans-family' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  icons: { icon: '/favicon.svg' },
};

export const viewport: Viewport = { viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={site.locale.split('-')[0]} className={font.variable} suppressHydrationWarning>
      <head>
        {/* Before first paint: lets CSS hide [data-reveal] content only when JS will reveal it. */}
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
      </head>
      <body className="flex min-h-screen flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2"
        >
          Lewati ke konten
        </a>
        <Navbar />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        {floatingWhatsApp && (
          <WhatsAppButton number={contact.whatsapp} message={floatingWhatsApp.message} />
        )}
        <JsonLd
          data={organizationJsonLd(site, {
            email: contact.email,
            telephone: contact.phone,
            sameAs: socials.map((s) => s.href),
          })}
        />
        <RevealOnScroll />
      </body>
    </html>
  );
}
