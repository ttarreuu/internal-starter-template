/**
 * Payment integration contract. The shop talks to PaymentProvider only; each gateway
 * (Midtrans, Xendit, Stripe, …) is one implementation. See README.md for adding one.
 */
import { AppError } from '@webscale/core/errors';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'expired' | 'refunded';

export interface PaymentRequest {
  orderId: string;
  /** Human-readable order number, shown to the customer and used as the gateway order id. */
  orderNumber: string;
  /** Integer minor units (IDR: whole rupiah). */
  amount: number;
  currency: string;
  customer: { name: string; email: string; phone?: string };
  items?: { name: string; quantity: number; unitPrice: number }[];
  /** Where the gateway sends the customer after paying. */
  returnUrl: string;
}

export interface PaymentSession {
  provider: string;
  /** Gateway transaction/invoice id. Stored on the order; webhooks are matched by it. */
  reference: string;
  /** Hosted payment page (redirect the customer here), if the gateway has one. */
  redirectUrl?: string;
  /** Instructions to show instead of / in addition to a redirect (bank transfer, VA number). */
  instructions?: { title: string; lines: string[] };
  expiresAt?: Date;
}

export interface PaymentEvent {
  provider: string;
  /** Unique per notification. Used for idempotency (gateways retry webhooks). */
  eventId: string;
  reference: string;
  status: PaymentStatus;
  /** Amount the gateway says was paid, in minor units. Always compare with the order total. */
  amount?: number;
  occurredAt: Date;
  raw: unknown;
}

export interface PaymentProvider {
  readonly name: string;
  /** Human label for checkout ("Transfer Bank", "QRIS / E-Wallet"). */
  readonly label: string;
  createPayment(request: PaymentRequest): Promise<PaymentSession>;
  /**
   * Verify the webhook signature and normalize the payload. MUST throw
   * AppError.unauthorized() when the signature is invalid. Omit for providers without webhooks.
   */
  parseWebhook?(request: Request): Promise<PaymentEvent>;
}

export interface PaymentRegistry {
  get(name: string): PaymentProvider;
  list(): PaymentProvider[];
}

export function createPaymentRegistry(providers: PaymentProvider[]): PaymentRegistry {
  const byName = new Map(providers.map((p) => [p.name, p]));
  return {
    get(name) {
      const provider = byName.get(name);
      if (!provider) throw AppError.badRequest(`Unknown payment provider: ${name}`);
      return provider;
    },
    list: () => [...byName.values()],
  };
}

/** Throws when a webhook reports a different amount than the order total (tampering or bugs). */
export function assertAmountMatches(event: PaymentEvent, expected: number): void {
  if (event.amount !== undefined && event.amount !== expected) {
    throw AppError.conflict(
      `Payment amount mismatch for ${event.reference}: expected ${expected}, got ${event.amount}`,
    );
  }
}

// ---------- Manual bank transfer (real payment method, no gateway) ----------

export interface BankAccount {
  bank: string;
  accountNumber: string;
  accountName: string;
}

/**
 * Customer transfers to a bank account; staff confirm payment in the admin panel.
 * Common for small Indonesian shops and a safe default until a gateway is contracted.
 */
export function manualTransferProvider(config: {
  accounts: BankAccount[];
  expiresInHours?: number;
  formatAmount: (amount: number, currency: string) => string;
  now?: () => Date;
}): PaymentProvider {
  const now = config.now ?? (() => new Date());
  return {
    name: 'manual-transfer',
    label: 'Transfer Bank',
    async createPayment(request) {
      if (config.accounts.length === 0) {
        throw AppError.external('Manual transfer', new Error('No bank accounts configured'));
      }
      const expiresAt = new Date(now().getTime() + (config.expiresInHours ?? 24) * 3_600_000);
      return {
        provider: 'manual-transfer',
        reference: request.orderNumber,
        expiresAt,
        instructions: {
          title: `Transfer ${config.formatAmount(request.amount, request.currency)}`,
          lines: [
            ...config.accounts.map((a) => `${a.bank} ${a.accountNumber} a.n. ${a.accountName}`),
            `Cantumkan nomor pesanan ${request.orderNumber} pada berita transfer.`,
            'Pesanan diproses setelah pembayaran kami konfirmasi.',
          ],
        },
      };
    },
  };
}
