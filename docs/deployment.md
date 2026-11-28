# Deployment

Per-starter specifics are in each starter's README ("Deploy"). This is the shared checklist.

## Before every production deploy

1. `bun run lint && bun run typecheck && bun run test && bun run build` pass locally (or in CI).
2. Every variable in `.env.example` is set on the host. For Next.js, `NEXT_PUBLIC_*` must exist **at build time** (they're inlined); for Astro, `SITE_URL` must exist at build time.
3. No secrets in `NEXT_PUBLIC_*` / `PUBLIC_*` variables. The Supabase key used by the app is the publishable/anon key, never `service_role`.
4. Database (Next.js starters): `bun run db:deploy` runs **before** the new version starts. New tables have `ENABLE ROW LEVEL SECURITY` in their migration.
5. Supabase Auth: Site URL = production origin; production `/**` added to redirect URLs; email templates point to `/auth/confirm`.
6. E-commerce: bank accounts in `src/lib/store.ts` are the customer's; gateway webhook URL registered (`/api/payments/<provider>/webhook`) with production keys.
7. Domain + HTTPS work; `robots.txt` and `sitemap` show the production origin.

## Hosting options

| Starter | Simplest | Alternatives |
|---|---|---|
| marketing-website | any Node host with `@astrojs/node`, or swap adapter for Vercel/Netlify/Cloudflare | static-only hosting if `/api/contact` is replaced by a form service |
| web-application | Vercel | Node host / Docker: `bun run build && bun run start` |
| ecommerce | Vercel | Node host / Docker |

Database: Supabase (Postgres + Auth). Use the **transaction pooler** (port 6543, `?pgbouncer=true`) for `DATABASE_URL` and the direct/session connection for `DIRECT_URL` (migrations).

## After deploy

- Smoke test: home page, login, one create/edit flow, (e-commerce) one test order with bank transfer, then cancel it in admin.
- Check server logs for `[api] unhandled error`, `[action]` and `[audit] write failed` lines.
- Rollback = redeploy the previous build. Migrations must be backward compatible with the previous version (add columns as nullable first; drop in a later release).
