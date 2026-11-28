---
name: new-page
description: Add a storefront page (public, SEO-friendly), a customer account page, or an admin page to the e-commerce store with the right layout, metadata and permission checks. Use for landing/campaign pages, policy pages, account settings, admin reports.
---

# New page

| Type | Location | Must have |
|---|---|---|
| Storefront (public) | `src/app/(shop)/<route>/page.tsx` | `export const metadata = pageMetadata({ title, description, path })` from `@/lib/seo` |
| Product-like dynamic | `src/app/(shop)/<route>/[slug]/page.tsx` | `generateMetadata` + JSON-LD (see `src/app/(shop)/products/[slug]/page.tsx`) |
| Customer account | `src/app/(shop)/account/<route>/page.tsx` | `const user = await requireUser('/account/<route>')`, `noindex: true` |
| Admin | `src/app/admin/<route>/page.tsx` | `if (!can(await requireUser(), '<permission>')) return <Forbidden />` **in the page itself**; add a link to `NAV` in `src/app/admin/layout.tsx` |

## Rules

- Storefront pages read through `src/features/catalog/queries.ts` (active products only). Don't query inactive products publicly.
- Prices via `<Price>` / `money()` from `src/features/catalog/components/price.tsx`.
- New public routes that should be indexed: add them to `src/app/sitemap.ts`. Private ones: add to `disallow` in `src/app/robots.ts`.
- Static content pages (about, shipping policy, FAQ) need no data; keep them Server Components.
- Interactive pieces: small `'use client'` components in `src/features/<feature>/components/`.

Verify with `bun run typecheck && bun run build`.
