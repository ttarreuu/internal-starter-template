import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { siteConfig, store } from '@/lib/store';
import './globals.css';

// Feeds the --font-sans-family token in @webscale/core/theme.css.
const geist = Geist({ subsets: ['latin'], variable: '--font-sans-family' });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig().url),
  title: { default: store.name, template: `%s | ${store.name}` },
  description: store.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={geist.variable} suppressHydrationWarning>
      <body className="font-sans">
        <ThemeProvider>
          <TooltipProvider>
            {children}
            <Toaster richColors position="top-center" />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
