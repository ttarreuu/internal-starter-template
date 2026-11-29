# Marketing Website

Next.js (App Router) + Tailwind CSS site: home page with all sections, portfolio, contact form, SEO and sitemap. Pages are prerendered (static HTML); only the contact form endpoint runs on the server.

## Setup

```bash
bun install
cp .env.example .env
bun run dev
```

Open http://localhost:3000. In development, contact form submissions are logged to the terminal.

## Customize for a customer

1. `src/config/site.ts`: name, description, navigation, contact details.
2. `src/app/globals.css`: brand colors and radius (override `:root` tokens). Font: `src/app/layout.tsx`.
3. `src/content/`: services, projects, testimonials, pricing, FAQ (JSON, validated by `src/lib/content.ts`).
4. `src/app/page.tsx`: reorder or remove sections.
5. `public/`: logo, favicon, images, `og.png` (1200×630, then set `defaultOgImage` in `site.ts`).

## Contact form

Submissions are validated on the server (`src/lib/contact.ts`) and POSTed as JSON to `CONTACT_WEBHOOK_URL`. Point it at Make, n8n, Zapier, a Slack workflow, Google Apps Script or your own API. Spam/abuse protection: a honeypot field plus a same-origin check for form posts.

Without `CONTACT_WEBHOOK_URL`, production submissions fail with an error instead of being silently dropped.

## Deploy

| Host | Change |
|---|---|
| Vercel | none: import the repo |
| VPS / Docker / any Node host | none: `bun run build && bun run start` (set `PORT`) |
| Netlify / Cloudflare | their Next.js adapters (OpenNext); no code changes |

Set `NEXT_PUBLIC_APP_URL` (at build time) and `CONTACT_WEBHOOK_URL` (at runtime) in the host's environment settings.
