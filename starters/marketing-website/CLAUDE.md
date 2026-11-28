# Marketing Website Starter (Astro)

Company profile, landing page, portfolio sites. Astro 7 · Tailwind 4 · static output; only `/api/contact` runs on a server.

## Where things are

| Need | File |
|---|---|
| Site name, URL, logo, nav, contact info, floating WhatsApp, socials | `src/config/site.ts` |
| Page copy (services, FAQ, pricing, testimonials, projects) | `src/content/*.json`, `src/content/projects/*.md` |
| Content schemas | `src/content.config.ts` |
| Content access (CMS boundary) | `src/lib/content.ts` |
| Brand colors, radius, font | `src/styles/global.css` (override `:root` tokens) |
| Sections (Hero, About, Services, Portfolio, Testimonials, Pricing, Faq, Cta, ContactForm, Navbar, Footer) | `src/components/sections/` |
| Primitives (Button, Section, Icon, WhatsAppButton) | `src/components/ui/` |
| `<head>` / SEO / JSON-LD | `src/components/Seo.astro` via `BaseLayout` props |
| Contact form logic + delivery | `src/lib/contact.ts` (tested), route `src/pages/api/contact.ts` |
| Env vars | `astro.config.mjs` `env.schema`, documented in `.env.example` |

## Rules

- Pages compose sections and pass content as props. Sections never call `getCollection` themselves.
- Pages read content only through `src/lib/content.ts`.
- Every page uses `BaseLayout` with `title` + `description`; add `jsonLd` for FAQ/breadcrumbs/products (helpers in `@webscale/core/seo`).
- Utility pages (`thank-you`, `404`) set `noindex` and are filtered out of the sitemap in `astro.config.mjs`.
- Styling: Tailwind classes using theme tokens (`bg-primary`, `text-muted-foreground`). No hex colors in components.
- Don't pass conflicting Tailwind classes to `Button` (there is no tailwind-merge). Add a variant instead.
- No client framework (React/Vue). Use small `<script>` tags for interactivity.
- Server code: `export const prerender = false` + `handleApi`/`apiError` from `@webscale/core/api`.
- Images: files in `public/images/`. Switch to `astro:assets` `<Image>` when optimization is needed (requires `sharp`).

## Design rules

The starter's look is a baseline; every customer site should end up looking like *their* brand.

- **Mobile first.** Most visitors are on phones. Build for 375px, then `sm:` (640), `md:` (768), `lg:` (1024). No horizontal scroll at any width.
- **Tap targets ≥ 44px** on mobile (`Button` md/lg already are). Form inputs use `text-base sm:text-sm` so iOS doesn't zoom on focus.
- **Brand through tokens.** Set `--primary`, `--radius`, `--font-sans-family` in `global.css` first; most of the site follows. Load a custom font with `<link>` in `BaseLayout` (no font packages without asking).
- **Hierarchy.** One `h1` per page, one primary CTA style per screen (others `secondary`/`ghost`). Headings use `text-balance`, paragraphs `text-pretty`.
- **Rhythm.** Wrap blocks in `Section`; alternate `muted` backgrounds; cards use `rounded-2xl border bg-card shadow-sm` with a hover state.
- **Motion is subtle.** Add `data-reveal` (optionally `style="--reveal-delay: 100ms"`) to fade content in on scroll. Put it on a wrapper, not on an element with its own hover transition. Never on the hero (it's the first paint). Respects reduced motion automatically.
- **Icons**: `Icon.astro` (inline SVG, no icon package). Add new paths there.
- **Images**: set `width`/`height` or an `aspect-*` class, `object-cover`, `loading="lazy"` below the fold. Never stretch a logo.
- **Verify visually.** After changing a page or section, run the `design-review` skill (screenshots at 375/768/1280). `bun run build` passing doesn't mean it looks right.

## Common tasks

- **New page**: `src/pages/<name>.astro` → `BaseLayout` + sections → add to `navigation` in `site.ts` if needed.
- **New section**: `src/components/sections/<Name>.astro`, typed `Props`, wrap in `Section` for spacing.
- **New content type**: schema in `content.config.ts` → data in `src/content/` → getter in `src/lib/content.ts`.
- **CMS**: replace the `file()`/`glob()` loaders with a CMS loader, or reimplement `src/lib/content.ts`. Pages stay unchanged.
- **Contact delivery other than webhook**: implement `ContactDelivery` in `src/lib/contact.ts`, return it from `resolveDelivery`.

## Commands

```bash
bun run dev        # http://localhost:4321
bun run build      # astro check + build → dist/
bun run start      # serve the build (Node adapter)
bun run test       # vitest (src/lib)
```

`SITE_URL` is read at **build** time (static pages bake in canonical URLs). Set it in the build environment.

## Skills

Task workflows in `.claude/skills/`: `new-page`, `new-section`, `design-review`, plus shared `review`, `run-tests`, `deploy-prep`. Use them instead of exploring the codebase for patterns.
