---
name: new-page
description: Add a page to the Astro marketing website (about, services detail, landing/campaign page, blog-style content) with SEO metadata, sections and sitemap inclusion. Use when the customer needs a new page or route on their company profile, landing page or portfolio site.
---

# New page

## Steps

1. Create `src/pages/<route>.astro` (or `src/pages/<folder>/[slug].astro` for content-driven pages, modeled on `src/pages/portfolio/[slug].astro`).
2. Wrap in `BaseLayout` with SEO props. `title` and `description` are required; add `jsonLd` when useful:

   ```astro
   ---
   import BaseLayout from '@/layouts/BaseLayout.astro';
   import Cta from '@/components/sections/Cta.astro';
   import { primaryCta } from '@/config/site';
   ---
   <BaseLayout title="Layanan Renovasi" description="Renovasi rumah dan kantor di Jakarta, dari desain sampai serah terima.">
     <!-- compose sections; pass content as props -->
     <Cta title="Siap mulai?" cta={primaryCta} />
   </BaseLayout>
   ```
3. Reuse sections from `src/components/sections/` before writing markup. If a new block is needed, use the `new-section` skill.
4. Content that the customer will edit (lists, cards, FAQs) goes in `src/content/` with a schema in `src/content.config.ts` and a getter in `src/lib/content.ts`. Don't hardcode it in the page.
5. Navigation: add to `navigation` in `src/config/site.ts` if it belongs in the menu.
6. Check it on phone, tablet and desktop with the `design-review` skill.
7. Sitemap is automatic. For pages that must not be indexed, pass `noindex` and add them to the `sitemap({ filter })` in `astro.config.mjs`.

## Rules

- Pages are static. Server code only in `src/pages/api/*.ts` with `export const prerender = false`.
- One `<h1>` per page (Hero renders it; otherwise add one).
- Images in `public/images/`, always with `alt` text (empty `alt=""` only for decorative images).

Verify: `bun run build` (runs `astro check`), then open the page with `bun run dev`.
