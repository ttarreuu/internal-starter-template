---
name: add-payment-provider
description: Integrate a payment gateway (Midtrans, Xendit, Stripe, DOKU, …) into the e-commerce store by implementing the PaymentProvider interface with signature-verified webhooks. Use when the customer wants online payment, QRIS, virtual accounts, e-wallets or cards.
---

# Add a payment provider

Contract and gateway sketches (Midtrans Snap, Xendit Invoice): read `vendor/webscale-modules/payment/README.md` (in the Webscale monorepo: `modules/payment/README.md`). **Check the gateway's current API docs**; the sketches may be outdated.

## Steps

1. Ask for: gateway name, sandbox credentials available?, payment methods wanted. Never put real keys in code or chat logs. Use `.env`.
2. Env: add keys to `src/env.ts` (server-only names, no `NEXT_PUBLIC_`) and `.env.example` (empty values + comment).
3. Create `src/lib/payment-providers/<gateway>.ts` exporting a `PaymentProvider`:
   - `name` = URL-safe id (`midtrans`), `label` = checkout text (`QRIS / E-Wallet / VA`).
   - `createPayment`: call the gateway with `orderNumber` as its order/external id and `amount` (integer rupiah); include shipping in item totals if the gateway requires items to sum to the amount. Return `{ provider, reference, redirectUrl }`. Throw `AppError.external(...)` on non-2xx.
   - `parseWebhook`: verify signature/callback token **first** with a constant-time compare (`tokensMatch` in `src/features/orders/identifiers.ts`); throw `AppError.unauthorized()` if invalid. Map statuses to `paid | pending | failed | expired | refunded`; `eventId` unique per notification; `amount` as integer.
4. Register it in `src/lib/payments.ts` (keep `manualTransferProvider` unless the customer wants it removed).
5. Tests: `src/lib/payment-providers/<gateway>.test.ts` with recorded sandbox payloads: valid signature → event, invalid → 401, each status mapping. Stub `fetch` for `createPayment`.
6. Gateway dashboard (tell the user): notification URL `https://<domain>/api/payments/<name>/webhook`, finish/return URL = order page.
7. Verify: `bun run typecheck && bun run test && bun run build`. With sandbox keys + a tunnel (e.g. `cloudflared`), place a test order and confirm the webhook moves it to `PAID`.

Don't change `src/features/orders/service.ts`: idempotency, amount check, cancellation and restocking already happen there.
