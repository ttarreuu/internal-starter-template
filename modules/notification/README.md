# notification

**Purpose:** send a notification to a user over one or more channels; failures in one channel don't affect the others.

**Dependencies:** none (providers are plugged in via functions).

**Public API**

| Export | Notes |
|---|---|
| `createNotifier({ channels, defaults?, onError? })` | `notify(n, channelNames?)` → per-channel results, never throws for channel errors |
| `NotificationChannel` | `{ name, send(n) }` |
| `inAppChannel(store)` | persist for the in-app inbox |
| `emailChannel({ resolveEmail, send, appUrl? })` | provider-agnostic: pass a function that calls Resend/Postmark/SES/SMTP |
| `consoleChannel` | dev logging |

**Usage**

```ts
await notifier.notify({ userId, type: 'invoice.paid', title: 'Invoice dibayar', link: `/invoices/${id}` });
await notifier.notify(n, ['email']); // explicit channels
```

**Adding WhatsApp/SMS:** implement `NotificationChannel` in the app (`src/lib/notifications.ts`) with the provider SDK; keep the SDK out of this module.

**Integration:** Prisma model `Notification` (`notifications`); inbox UI at `/notifications`.

**Testing:** `notification.test.ts`; service tests capture notifications with an `inAppChannel` that pushes to an array.
