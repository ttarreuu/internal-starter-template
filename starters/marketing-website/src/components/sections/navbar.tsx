'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { logo, navigation, primaryCta, site } from '@/config/site';
import { cn } from '@/lib/utils';

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Page links (not /#anchors) get aria-current on their page and sub-pages.
  const path = pathname.replace(/\/$/, '') || '/';
  const isCurrent = (href: string) =>
    !href.includes('#') &&
    (href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`));
  const current = (href: string) => (isCurrent(href) ? ('page' as const) : undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    // Close when resizing up to the desktop layout.
    const desktop = window.matchMedia('(min-width: 768px)');
    const onResize = (e: MediaQueryListEvent) => e.matches && setOpen(false);
    document.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onResize);
    };
  }, [open]);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b border-transparent bg-background/80 backdrop-blur-md transition-[border-color,box-shadow]',
        scrolled && 'border-border/60 shadow-sm',
      )}
    >
      <nav
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6"
        aria-label="Utama"
      >
        <Link
          href="/"
          className="flex min-h-11 shrink-0 items-center gap-2 text-lg font-bold tracking-tight"
        >
          {logo ? (
            <Image
              src={logo.src}
              alt={logo.alt ?? site.name}
              width={logo.width}
              height={logo.height}
              className="h-8 w-auto"
              priority
            />
          ) : (
            site.name
          )}
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {navigation.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={current(item.href)}
                className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden md:block">
          <Button href={primaryCta.href} size="sm">
            {primaryCta.label}
          </Button>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="group -mr-2 inline-flex size-11 items-center justify-center rounded-md hover:bg-accent md:hidden"
          aria-controls="mobile-menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sr-only">{open ? 'Tutup menu' : 'Buka menu'}</span>
          <Icon name="menu" className="size-6 group-aria-expanded:hidden" />
          <Icon name="close" className="hidden size-6 group-aria-expanded:block" />
        </button>
      </nav>

      <div
        id="mobile-menu"
        className={cn('border-t border-border bg-background md:hidden', !open && 'hidden')}
        onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}
      >
        <ul className="space-y-1 px-4 py-4">
          {navigation.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={current(item.href)}
                className="block rounded-md px-3 py-3 text-base hover:bg-accent aria-[current=page]:bg-accent aria-[current=page]:font-medium"
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li className="pt-3">
            <Button href={primaryCta.href} size="lg" className="w-full">
              {primaryCta.label}
            </Button>
          </li>
        </ul>
      </div>
    </header>
  );
}
