import { describe, expect, it } from 'vitest';
import { computeTotals, remainingForFreeShipping } from './pricing';

const shipping = { flatRate: 20_000, freeAbove: 500_000 };

describe('computeTotals', () => {
  it('sums lines and adds flat shipping', () => {
    expect(
      computeTotals(
        [
          { unitPrice: 75_000, quantity: 2 },
          { unitPrice: 30_000, quantity: 1 },
        ],
        shipping,
      ),
    ).toEqual({ itemCount: 3, subtotal: 180_000, shippingCost: 20_000, total: 200_000 });
  });

  it('gives free shipping at the threshold (inclusive)', () => {
    expect(computeTotals([{ unitPrice: 250_000, quantity: 2 }], shipping).shippingCost).toBe(0);
  });

  it('charges nothing for an empty cart', () => {
    expect(computeTotals([], shipping)).toEqual({
      itemCount: 0,
      subtotal: 0,
      shippingCost: 0,
      total: 0,
    });
  });

  it('never gives free shipping when freeAbove is null', () => {
    expect(
      computeTotals([{ unitPrice: 9_999_999, quantity: 1 }], { flatRate: 15_000, freeAbove: null })
        .shippingCost,
    ).toBe(15_000);
  });
});

describe('remainingForFreeShipping', () => {
  it('returns the gap or null', () => {
    expect(remainingForFreeShipping(450_000, shipping)).toBe(50_000);
    expect(remainingForFreeShipping(500_000, shipping)).toBeNull();
  });
});
