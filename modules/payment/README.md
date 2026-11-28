# payment

**Purpose:** one contract for every payment method, so checkout code never changes when a gateway is added or replaced.

**Dependencies:** `@webscale/core`. Gateway SDKs/HTTP calls live only in provider files inside the app.

**Public API**

| Export | Notes |
|---|---|
| `PaymentProvider` | `name`, `label`, `createPayment(req) → PaymentSession`, optional `parseWebhook(request) → PaymentEvent` |
| `PaymentRequest` / `PaymentSession` / `PaymentEvent` / `PaymentStatus` | amounts are integer minor units |
| `createPaymentRegistry(providers)` | `get(name)` (400 on unknown), `list()` |
| `assertAmountMatches(event, expectedTotal)` | 409 on mismatch, always called before marking paid |
| `manualTransferProvider({ accounts, formatAmount, expiresInHours? })` | real bank-transfer flow; staff confirm payment in admin |

**How the e-commerce starter uses it** (`starters/ecommerce`):
`starters/ecommerce/src/lib/payments.ts` (registry) → `starters/ecommerce/src/features/orders/service.ts` (`placeOrder` calls `createPayment`; `handlePaymentEvent` applies webhooks idempotently) → `starters/ecommerce/src/app/api/payments/[provider]/webhook/route.ts`.

## Adding a gateway

1. Create `src/lib/payment-providers/<gateway>.ts` in the app implementing `PaymentProvider`. Read credentials from `env()` (add them to `src/env.ts` and `.env.example`).
2. `createPayment`: call the gateway, return `{ provider, reference, redirectUrl? | instructions?, expiresAt? }`. `reference` must be what the webhook later identifies the payment by.
3. `parseWebhook`: **verify the signature first** (throw `AppError.unauthorized()` if invalid), then map the payload to `PaymentEvent`. `eventId` must be unique per notification (gateways retry).
4. Register it in `src/lib/payments.ts`, and set the webhook URL in the gateway dashboard: `https://<domain>/api/payments/<name>/webhook`.
5. Test with the gateway sandbox. Unit-test the signature check and status mapping with recorded payloads.

Endpoints and fields below reflect the gateways' public docs at the time of writing. **Check the current docs before implementing.**

### Midtrans Snap (sketch)

```ts
const base = env().MIDTRANS_IS_PRODUCTION ? 'https://app.midtrans.com' : 'https://app.sandbox.midtrans.com';
const auth = `Basic ${Buffer.from(`${env().MIDTRANS_SERVER_KEY}:`).toString('base64')}`;

async createPayment(req) {
  const res = await fetch(`${base}/snap/v1/transactions`, {
    method: 'POST',
    headers: { authorization: auth, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      transaction_details: { order_id: req.orderNumber, gross_amount: req.amount },
      customer_details: { first_name: req.customer.name, email: req.customer.email, phone: req.customer.phone },
      // item_details must sum to gross_amount: include shipping as an item.
      callbacks: { finish: req.returnUrl },
    }),
  });
  if (!res.ok) throw AppError.external('Midtrans', new Error(`HTTP ${res.status}`));
  const { redirect_url } = await res.json();
  return { provider: 'midtrans', reference: req.orderNumber, redirectUrl: redirect_url };
}

async parseWebhook(request) {
  const n = await request.json();
  // signature_key = SHA512(order_id + status_code + gross_amount + serverKey)
  const expected = createHash('sha512')
    .update(n.order_id + n.status_code + n.gross_amount + env().MIDTRANS_SERVER_KEY).digest('hex');
  if (!tokensMatch(expected, n.signature_key)) throw AppError.unauthorized();
  const status =
    n.transaction_status === 'settlement' || (n.transaction_status === 'capture' && n.fraud_status === 'accept') ? 'paid'
    : n.transaction_status === 'expire' ? 'expired'
    : ['deny', 'cancel', 'failure'].includes(n.transaction_status) ? 'failed'
    : n.transaction_status === 'refund' ? 'refunded' : 'pending';
  return {
    provider: 'midtrans', eventId: `${n.transaction_id}:${n.transaction_status}`, reference: n.order_id,
    status, amount: Math.round(Number(n.gross_amount)), occurredAt: new Date(), raw: n,
  };
}
```

### Xendit Invoice (sketch)

- `createPayment`: `POST https://api.xendit.co/v2/invoices` (Basic auth, secret key as username) with `external_id: orderNumber`, `amount`, `success_redirect_url`; return `{ reference: orderNumber, redirectUrl: invoice_url }`.
- `parseWebhook`: compare header `x-callback-token` with your configured callback token (constant-time); map `status` `PAID`/`SETTLED` → `paid`, `EXPIRED` → `expired`; `eventId: id + status`, `reference: external_id`, `amount: paid_amount`.

**Testing:** `payment.test.ts` (manual provider, registry, amount check). Webhook idempotency, amount mismatch and expiry are covered in `starters/ecommerce/src/features/orders/service.test.ts`.
