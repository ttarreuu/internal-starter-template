# Marketing Website Starter (Next.js)

Company profile, landing page, portfolio, personal branding, restaurant/hotel, property and other content sites. Next.js 16 App Router · React 19 · Tailwind 4. Every page is prerendered at build time; only `/api/contact` runs on the server. No database, no auth, no shadcn/ui: keep it a content site.

## Where things are

| Need | File |
|---|---|
| Site name, URL, logo, nav, contact info, floating WhatsApp, socials | `src/config/site.ts` |
| Page copy (services, FAQ, pricing, testimonials, projects) | `src/content/*.json` |
| Content schemas + getters (CMS boundary) | `src/lib/content.ts` (tested by `content.test.ts`) |
| Brand colors, radius | `src/app/globals.css` (override `:root` tokens) |
| Font | `src/app/layout.tsx` (`next/font`, feeds `--font-sans-family`) |
| Pages | `src/app/**/page.tsx` (home, `portfolio`, `portfolio/[slug]`, `contact`, `thank-you`, `not-found.tsx`) |
| Sections (Hero, About, Services, Portfolio, Testimonials, Pricing, Faq, Cta, ContactForm, Navbar, Footer) | `src/components/sections/` |
| Primitives (Button, Section, Icon, WhatsAppButton) | `src/components/ui/` |
| SEO: page metadata / JSON-LD / sitemap / robots | `src/lib/seo.ts` (`pageMetadata`, `SITEMAP_PATHS`), `src/components/json-ld.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts` |
| Contact form logic + delivery | `src/lib/contact.ts` (tested), route `src/app/api/contact/route.ts` |
| Env vars | `src/env.ts`, documented in `.env.example` |

## Rules

- Pages compose sections and pass content as props. Sections never read content files themselves.
- Pages read content only through `src/lib/content.ts`.
- Every page exports `metadata = pageMetadata({ title, description, path })` (or `generateMetadata` for dynamic routes). Add `<JsonLd>` for FAQ/breadcrumbs (helpers in `@webscale/core/seo`). The root layout already adds Organization.
- New indexable page → add its path to `SITEMAP_PATHS` in `src/lib/seo.ts`. Utility pages (`thank-you`) pass `noindex: true` and stay out of the sitemap.
- Keep pages static: no `cookies()`, `headers()`, `useSearchParams` or uncached fetches in pages. Dynamic routes use `generateStaticParams` + `dynamicParams = false`.
- Server Components by default. `'use client'` only for interactivity, in small leaf components (see `navbar.tsx`, `contact-form-fields.tsx`, `reveal-on-scroll.tsx`).
- Server code: route handlers in `src/app/api/` using `handleApi`/`apiError` from `@webscale/core/api`; validate with Zod.
- Styling: Tailwind classes using theme tokens (`bg-primary`, `text-muted-foreground`). No hex colors in components. Merge classes with `cn()` from `@/lib/utils`.
- Images: files in `public/images/`, rendered with `next/image` (`width`/`height` or `fill` + `sizes`; `priority` only above the fold).
- No new UI libraries (shadcn, icon packs, animation libs) without asking. Files are kebab-case (`hero.tsx`), exports PascalCase (`Hero`).

## Design rules

The starter's look is a baseline; every customer site should end up looking like *their* brand.

- **Mobile first.** Most visitors are on phones. Build for 375px, then `sm:` (640), `md:` (768), `lg:` (1024). No horizontal scroll at any width.
- **Tap targets ≥ 44px** on mobile (`Button` md/lg already are). Form inputs use `text-base sm:text-sm` so iOS doesn't zoom on focus.
- **Brand through tokens.** Set `--primary`, `--radius` in `globals.css` and the font in `layout.tsx` first; most of the site follows.
- **Hierarchy.** One `h1` per page, one primary CTA style per screen (others `secondary`/`ghost`). Headings use `text-balance`, paragraphs `text-pretty`.
- **Rhythm.** Wrap blocks in `Section`; alternate `muted` backgrounds; cards use `rounded-2xl border bg-card shadow-sm` with a hover state.
- **Motion is subtle.** Add `data-reveal` (optionally `style={revealDelay(100)}`) to fade content in on scroll. Put it on a wrapper, not on an element with its own hover transition. Never on the hero (it's the first paint). Respects reduced motion automatically.
- **Icons**: `src/components/ui/icon.tsx` (inline SVG, no icon package). Add new paths there.
- **Images**: `aspect-*` class + `object-cover`. Never stretch a logo.
- **Verify visually.** After changing a page or section, run the `design-review` skill (screenshots at 375/768/1280). `bun run build` passing doesn't mean it looks right.

## Common tasks

- **New page**: `src/app/<route>/page.tsx` → `pageMetadata` + sections → `SITEMAP_PATHS` → `navigation` in `site.ts` if needed.
- **New section**: `src/components/sections/<name>.tsx`, typed props interface, wrap in `Section` for spacing.
- **New content type**: Zod schema + getter in `src/lib/content.ts` → data in `src/content/<name>.json` → add it to `content.test.ts`.
- **CMS**: reimplement the getters in `src/lib/content.ts` (fetch + parse with the same schemas). Pages stay unchanged.
- **Contact delivery other than webhook**: implement `ContactDelivery` in `src/lib/contact.ts`, return it from `resolveDelivery`.

## Commands

```bash
bun run dev        # http://localhost:3000
bun run build      # next build → .next/ (prerenders every page)
bun run start      # serve the build
bun run typecheck  # next typegen + tsc
bun run test       # vitest (src/lib)
```

`NEXT_PUBLIC_APP_URL` is read at **build** time (prerendered pages bake in canonical URLs). Set it in the build environment.

## Skills

Task workflows in `.claude/skills/`: `new-page`, `new-section`, `design-review`, plus shared `review`, `run-tests`, `deploy-prep`. Use them instead of exploring the codebase for patterns.
