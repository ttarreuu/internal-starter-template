---
name: new-page
description: Add a page to the Next.js marketing website (about, services detail, landing/campaign page, blog-style content) with SEO metadata, sections and sitemap inclusion. Use when the customer needs a new page or route on their company profile, landing page or portfolio site.
---

# New page

## Steps

1. Create `src/app/<route>/page.tsx` (or `src/app/<folder>/[slug]/page.tsx` for content-driven pages, modeled on `src/app/portfolio/[slug]/page.tsx`).
2. Export metadata with `pageMetadata`. `title`, `description` and `path` are required; add `<JsonLd>` when useful:

   ```tsx
   import { Cta } from '@/components/sections/cta';
   import { primaryCta } from '@/config/site';
   import { pageMetadata } from '@/lib/seo';

   export const metadata = pageMetadata({
     title: 'Layanan Renovasi',
     description: 'Renovasi rumah dan kantor di Jakarta, dari desain sampai serah terima.',
     path: '/layanan/renovasi',
   });

   export default function RenovationPage() {
     return (
       <>
         {/* compose sections; pass content as props */}
         <Cta title="Siap mulai?" cta={primaryCta} />
       </>
     );
   }
   ```
3. Reuse sections from `src/components/sections/` before writing markup. If a new block is needed, use the `new-section` skill.
4. Content that the customer will edit (lists, cards, FAQs) goes in `src/content/<name>.json` with a schema and getter in `src/lib/content.ts`. Don't hardcode it in the page.
5. Sitemap: add the path to `SITEMAP_PATHS` in `src/lib/seo.ts` (dynamic routes: extend `src/app/sitemap.ts`). Pages that must not be indexed pass `noindex: true` and stay out.
6. Navigation: add to `navigation` in `src/config/site.ts` if it belongs in the menu.
7. Check it on phone, tablet and desktop with the `design-review` skill.

## Rules

- Pages are static Server Components. No `cookies()`, `headers()`, `useSearchParams`; dynamic routes use `generateStaticParams` + `export const dynamicParams = false`. Server code only in `src/app/api/**/route.ts`.
- One `<h1>` per page (Hero renders it; otherwise add one).
- Images in `public/images/` via `next/image`, always with `alt` text (empty `alt=""` only for decorative images).

Verify: `bun run build` (route table should show the page as `○` or `●`, not `ƒ`), then open it with `bun run dev`.
