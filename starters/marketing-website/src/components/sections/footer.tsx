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
          <ul className="mt-2 text-sm text-muted-foreground sm:mt-3 sm:space-y-2">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-11 items-center hover:text-foreground sm:min-h-0">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-sm font-semibold">Kontak</p>
          <ul className="mt-2 text-sm text-muted-foreground sm:mt-3 sm:space-y-2">
            <li>
              <a href={`mailto:${contact.email}`} className="inline-flex min-h-11 items-center hover:text-foreground sm:min-h-0">
                {contact.email}
              </a>
            </li>
            <li>
              <a href={`https://wa.me/${contact.whatsapp}`} className="inline-flex min-h-11 items-center hover:text-foreground sm:min-h-0">
                {contact.phone}
              </a>
            </li>
            <li className="py-3 sm:py-0">{contact.address}</li>
          </ul>
          {socials.length > 0 && (
            <ul className="mt-2 flex gap-6 text-sm sm:mt-4 sm:gap-4">
              {socials.map((s) => (
                <li key={s.href}>
                  <a
                    href={s.href}
                    rel="noopener"
                    target="_blank"
                    className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground sm:min-h-0"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-border px-4 pt-6 pb-24 text-center text-xs text-muted-foreground sm:pb-6">
        © {year} {site.name}. All rights reserved.
      </div>
    </footer>
  );
}
