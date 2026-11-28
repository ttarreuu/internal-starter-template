# Marketing Website

Astro + Tailwind CSS site: home page with all sections, portfolio, contact form, SEO and sitemap.

## Setup

```bash
bun install
cp .env.example .env
bun run dev
```

Open http://localhost:4321. In development, contact form submissions are logged to the terminal.

## Customize for a customer

1. `src/config/site.ts`: name, description, navigation, contact details.
2. `src/styles/global.css`: brand colors and font (override `:root` tokens).
3. `src/content/`: services, projects, testimonials, pricing, FAQ.
4. `src/pages/index.astro`: reorder or remove sections.
5. `public/`: logo, favicon, images, `og.png` (1200×630, then set `defaultOgImage` in `site.ts`).

## Contact form

Submissions are validated on the server (`src/lib/contact.ts`) and POSTed as JSON to `CONTACT_WEBHOOK_URL`. Point it at Make, n8n, Zapier, a Slack workflow, Google Apps Script or your own API. Spam protection: a honeypot field plus Astro's built-in cross-site form check.

Without `CONTACT_WEBHOOK_URL`, production submissions fail with an error instead of being silently dropped.

## Deploy

| Host | Change |
|---|---|
| VPS / Docker / any Node host | none: `bun run build && bun run start` (set `HOST`, `PORT`) |
| Vercel | `bun add @astrojs/vercel`, replace `node(...)` with `vercel()` in `astro.config.mjs` |
| Netlify | `bun add @astrojs/netlify`, replace with `netlify()` |
| Cloudflare | `bun add @astrojs/cloudflare`, replace with `cloudflare()` |

Set `SITE_URL` (at build time) and `CONTACT_WEBHOOK_URL` (at runtime) in the host's environment settings.
