import { ShoppingBag, User } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getCartCount } from '@/features/cart/cart';
import { can, getCurrentUser } from '@/lib/auth';
import { store } from '@/lib/store';

export async function SiteHeader() {
  const [user, cartCount] = await Promise.all([getCurrentUser(), getCartCount()]);
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="text-lg font-bold tracking-tight">
          {store.name}
        </Link>
        <nav className="flex gap-4 text-sm text-muted-foreground">
          <Link href="/products" className="hover:text-foreground">
            Produk
          </Link>
          {can(user, 'admin:access') && (
            <Link href="/admin" className="hover:text-foreground">
              Admin
            </Link>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="icon" asChild>
            <Link
              href={user ? '/account/orders' : '/login'}
              aria-label={user ? 'Akun saya' : 'Masuk'}
            >
              <User />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" asChild className="relative">
            <Link href="/cart" aria-label={`Keranjang (${cartCount} item)`}>
              <ShoppingBag />
              {cartCount > 0 && (
                <span className="absolute top-1 right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
                  {cartCount > 99 ? '99' : cartCount}
                </span>
              )}
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <p>
          © {new Date().getFullYear()} {store.name}
        </p>
        <p>
          <a href={`mailto:${store.contact.email}`} className="hover:text-foreground">
            {store.contact.email}
          </a>
          {' · '}
          <a href={`https://wa.me/${store.contact.whatsapp}`} className="hover:text-foreground">
            WhatsApp
          </a>
        </p>
      </div>
    </footer>
  );
}
