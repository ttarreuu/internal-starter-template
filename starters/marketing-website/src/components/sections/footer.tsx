import Link from 'next/link';
import { contact, navigation, site, socials } from '@/config/site';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="text-lg font-bold">{site.name}</p>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">{site.description}</p>
        </div>

        <nav aria-label="Footer">
          <p className="text-sm font-semibold">Menu</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-foreground">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-sm font-semibold">Kontak</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <a href={`mailto:${contact.email}`} className="hover:text-foreground">
                {contact.email}
              </a>
            </li>
            <li>
              <a href={`https://wa.me/${contact.whatsapp}`} className="hover:text-foreground">
                {contact.phone}
              </a>
            </li>
            <li>{contact.address}</li>
          </ul>
          {socials.length > 0 && (
            <ul className="mt-4 flex gap-4 text-sm">
              {socials.map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    rel="noopener"
                    target="_blank"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {year} {site.name}. All rights reserved.
      </div>
    </footer>
  );
}
