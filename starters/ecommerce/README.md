# E-commerce

Next.js online store starter: catalog with categories and search, cart, guest checkout, bank-transfer payments (gateway-ready), order tracking, customer accounts, and an admin panel for products and orders.

## Setup

1. Create a Supabase project, then `cp .env.example .env` and fill it in. Set `INITIAL_ADMIN_EMAIL` to your email.
2. Install, create tables, add sample products:
   ```bash
   bun install
   bun run db:deploy
   bun run db:seed
   ```
3. Supabase → Authentication → URL Configuration: Site URL = `NEXT_PUBLIC_APP_URL`, redirect URL `http://localhost:3000/**`. Email templates link to `/auth/confirm?token_hash={{ .TokenHash }}&type=<email|recovery>&next=<path>` (same as the web-application starter).
4. `bun run dev` → http://localhost:3000. Sign up with `INITIAL_ADMIN_EMAIL`, then open `/admin`.

## Customize for a customer

- `src/lib/store.ts`: name, shipping rule, bank accounts, max quantity.
- `src/app/globals.css`: brand colors. Storefront pages: `src/app/(shop)/`.
- Products and categories: `/admin/products` (categories via `prisma/seed.ts` or Prisma Studio for now).

## Order flow

```
cart → checkout (server reprices, reserves stock atomically) → PENDING_PAYMENT
  ├─ bank transfer: customer sees instructions → staff "Konfirmasi pembayaran" → PAID
  └─ gateway: redirect → gateway webhook (signature + amount verified) → PAID
PAID → PROCESSING → SHIPPED (tracking no.) → COMPLETED
cancel (before shipping) → stock restored
```

## Payments

Bank transfer works out of the box. To add Midtrans, Xendit or another gateway, follow `modules/payment/README.md`: implement one `PaymentProvider` file, register it in `src/lib/payments.ts`, and set the webhook URL `https://<domain>/api/payments/<provider>/webhook` in the gateway dashboard.

## Roles

| Role | Access |
|---|---|
| ADMIN | everything |
| STAFF | admin panel: products and orders |
| CUSTOMER | own orders (`/account/orders`) |

## Deploy

Any Node host or Vercel. Set every variable from `.env.example` **at build time and runtime** (`NEXT_PUBLIC_*` are inlined during the build), run `bun run db:deploy`, then `bun run build && bun run start`.

Not included yet (add per project): product image upload (Supabase Storage), courier rate APIs, email receipts, unpaid-order expiry job (add an `expireUnpaid()` method to `src/features/orders/service.ts` that cancels `PENDING_PAYMENT` orders past `paymentData.expiresAt` through the existing `cancel` logic, and run it on a schedule).
