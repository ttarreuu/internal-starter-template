import { describe, expect, it } from 'vitest';
import {
  assertAmountMatches,
  createPaymentRegistry,
  manualTransferProvider,
  type PaymentEvent,
} from '.';

const request = {
  orderId: 'o1',
  orderNumber: 'INV-20261128-ABC123',
  amount: 150_000,
  currency: 'IDR',
  customer: { name: 'Siti', email: 's@x.co' },
  returnUrl: 'https://shop.example/orders/INV-20261128-ABC123',
};

const manual = manualTransferProvider({
  accounts: [{ bank: 'BCA', accountNumber: '1234567890', accountName: 'PT Toko' }],
  formatAmount: (amount) => `Rp${amount}`,
  now: () => new Date('2026-11-28T00:00:00Z'),
});

describe('manualTransferProvider', () => {
  it('returns bank instructions referencing the order number', async () => {
    const session = await manual.createPayment(request);
    expect(session.reference).toBe(request.orderNumber);
    expect(session.redirectUrl).toBeUndefined();
    expect(session.instructions?.title).toBe('Transfer Rp150000');
    expect(session.instructions?.lines.join('\n')).toContain('BCA 1234567890');
    expect(session.expiresAt?.toISOString()).toBe('2026-11-29T00:00:00.000Z');
  });

  it('fails clearly when no accounts are configured', async () => {
    const empty = manualTransferProvider({ accounts: [], formatAmount: String });
    await expect(empty.createPayment(request)).rejects.toMatchObject({
      code: 'EXTERNAL_SERVICE_ERROR',
    });
  });
});

describe('registry', () => {
  it('looks providers up by name', () => {
    const registry = createPaymentRegistry([manual]);
    expect(registry.get('manual-transfer')).toBe(manual);
    expect(() => registry.get('nope')).toThrowError(
      expect.objectContaining({ code: 'BAD_REQUEST' }),
    );
  });
});

describe('assertAmountMatches', () => {
  const event: PaymentEvent = {
    provider: 'x',
    eventId: 'e1',
    reference: 'r1',
    status: 'paid',
    amount: 150_000,
    occurredAt: new Date(),
    raw: {},
  };
  it('passes on equal amounts and fails on mismatch', () => {
    expect(() => assertAmountMatches(event, 150_000)).not.toThrow();
    expect(() => assertAmountMatches(event, 1)).toThrowError(
      expect.objectContaining({ code: 'CONFLICT' }),
    );
  });
});
