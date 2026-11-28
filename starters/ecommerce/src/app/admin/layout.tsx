import Link from 'next/link';
import { Forbidden } from '@/components/forbidden';
import { can, requireUser } from '@/lib/auth';
import { store } from '@/lib/store';

const NAV = [
  { href: '/admin', label: 'Ringkasan' },
  { href: '/admin/orders', label: 'Pesanan' },
  { href: '/admin/products', label: 'Produk' },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser('/admin');
  const allowed = can(user, 'admin:access');

  return (
    <div className="min-h-svh bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
          <Link href="/admin" className="font-semibold">
            {store.name} · Admin
          </Link>
          {allowed && (
            <nav className="flex gap-4 text-sm text-muted-foreground">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="hover:text-foreground">
                  {item.label}
                </Link>
              ))}
            </nav>
          )}
          <Link href="/" className="ml-auto text-sm text-muted-foreground hover:text-foreground">
            Lihat toko →
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{allowed ? children : <Forbidden />}</main>
    </div>
  );
}
