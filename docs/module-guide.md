# Module Guide

A module is a reusable feature that more than one customer project needs (auth, RBAC, payments, …).
Modules live in `modules/<name>/` and are exported as `@webscale/modules/<name>`.

## When to create a module

- The same feature exists (or is about to) in 2+ projects or starters.
- It has a clear interface independent of one customer's business rules.

If not, keep it as a feature inside the starter (`src/features/<name>`). Promote later.

## Module contract

```text
modules/<name>/
├── README.md       purpose · dependencies · public API · config · usage · integration · testing
├── index.ts        public API only: types, interfaces, service factories
├── <name>.test.ts  unit tests against the interface (fakes, no network/DB)
└── <adapter>.ts    optional: one file per external provider (e.g. supabase.ts)
```

Rules:

1. `index.ts` exports interfaces and pure logic. It never imports an SDK.
2. External services are reached through an interface the module defines (`PaymentProvider`, `NotificationChannel`, …). Adapters implement it in their own file and own the SDK import.
3. Persistence is injected (a small store interface), so the module doesn't own the Prisma schema. The starter's schema includes the required models; the module README lists them.
4. Configuration comes in as typed function arguments, not by reading `process.env` inside the module.
5. No customer-specific business rules.

## Consuming a module in a starter

```ts
// src/lib/payments.ts (starter-owned wiring)
import { createPaymentService } from '@webscale/modules/payment';
import { env } from '@/env';
export const payments = createPaymentService({ provider: /* adapter */ });
```

Wiring files sit in the starter's `src/lib/`. Feature code imports the wired instance, not the module factory.

## Module catalog

The status of each module (implemented / interface-only) is listed in `modules/README.md`.
