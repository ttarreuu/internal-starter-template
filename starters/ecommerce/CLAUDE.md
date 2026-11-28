# E-commerce Starter (Next.js)

Online store: catalog, cart, checkout, payments, order management. Next.js 16 · shadcn/ui · Prisma 7 + PostgreSQL · Supabase Auth. Guests can buy without an account.

## Where things are

| Need | File |
|---|---|
| Store name, currency, shipping, bank accounts | `src/lib/store.ts` (first file to edit) |
| Env vars | `src/env.ts` + `.env.example` |
| Roles (ADMIN, STAFF, CUSTOMER) | `src/lib/rbac.ts` |
| Auth guards | `src/lib/auth.ts`: `getCurrentUser()` (storefront), `requireUser()`, `can()` |
| Payment providers | `src/lib/payments.ts` · contract + gateway guide `modules/payment/README.md` |
| Next.js metadata from core SEO | `src/lib/seo.ts` (`pageMetadata`) |
| Catalog (public reads / admin writes) | `src/features/catalog/queries.ts` / `admin.ts` |
| Cart (cookie + DB) and price math | `src/features/cart/cart.ts`, `pricing.ts` |
| **Order rules** (checkout, webhooks, fulfilment) | `src/features/orders/service.ts` (pure, tested) · Prisma impl `store.ts` · wiring `server.ts` |
| Order lifecycle | `src/features/orders/status.ts` (only place transitions are defined) |
| Webhook endpoint | `src/app/api/payments/[provider]/webhook/route.ts` |
| Storefront / admin pages | `src/app/(shop)/…` / `src/app/admin/…` |

## Rules

- **Never trust client prices or totals.** Checkout reprices from the DB (`placeOrder`). Don't add hidden price fields to forms.
- **Stock changes only through the order store**: atomic decrement in `createOrder`, `restock` on cancel. No `product.update({ stock })` outside admin product editing.
- **Order status changes only through `orderService`** (validated by `ORDER_TRANSITIONS`, optimistic updates). Never `db.order.update({ status })` directly.
- Webhooks: provider verifies signature → `handlePaymentEvent` (idempotent, amount-checked). Never mark an order paid from a redirect/return URL. Only from a verified webhook or staff confirmation.
- Orders snapshot name/SKU/price in `OrderItem`. Display history from the snapshot, not the current product.
- Guest order pages require `?token=`; respond 404 (not 403) for unauthorized lookups.
- **Admin pages check permissions themselves** (`can(await requireUser(), '…')`). Layouts don't protect pages in the App Router.
- Money = integer rupiah; display with `money()` from `src/features/catalog/components/price.tsx`.
- Server actions, forms and tables follow `src/features/catalog/actions.ts`, `src/components/form.tsx` and `src/components/data-table.tsx`.

## Database

- Every new table: `ALTER TABLE "<table>" ENABLE ROW LEVEL SECURITY;` in its migration (blocks the Supabase public API).
- Generated client `src/generated/prisma` is gitignored. Don't read it.

## Performance

The storefront renders per request (`src/app/(shop)/layout.tsx` → `force-dynamic`) so stock and cart are always current. When traffic grows, cache catalog reads (e.g. `unstable_cache` around `src/features/catalog/queries.ts` with tag revalidation from `src/features/catalog/actions.ts`); keep cart, checkout and order pages dynamic.

## Env gotcha

`NEXT_PUBLIC_*` values are inlined at **build** time (robots.txt, metadataBase, client code). Set `NEXT_PUBLIC_APP_URL` in the build environment, not only at runtime.

## Commands

```bash
bun run dev | typecheck | test | build
bun run db:migrate | db:deploy | db:seed | db:studio
```

## Skills

Task workflows in `.claude/skills/`: `add-payment-provider`, `new-admin-crud`, `new-api-endpoint`, `new-page`, plus shared `review`, `run-tests`, `deploy-prep`. Use them instead of exploring the codebase for patterns.
