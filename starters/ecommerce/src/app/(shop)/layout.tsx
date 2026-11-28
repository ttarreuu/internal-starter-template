import { SiteFooter, SiteHeader } from '@/components/shop/site-header';

// Rendered per request: prices, stock, cart and login state must be current, and the
// build has no database. To cache catalog pages later, see CLAUDE.md → "Performance".
export const dynamic = 'force-dynamic';

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      <SiteFooter />
    </div>
  );
}
