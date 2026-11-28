import { describe, expect, it } from 'vitest';
import { assertInStock, findShortages, mergeLines } from '.';

describe('inventory', () => {
  it('merges duplicate lines and drops zero quantities', () => {
    expect(
      mergeLines([
        { productId: 'a', quantity: 1 },
        { productId: 'a', quantity: 2 },
        { productId: 'b', quantity: 0 },
      ]),
    ).toEqual([{ productId: 'a', quantity: 3 }]);
  });

  it('finds shortages, treating unknown products as zero stock', () => {
    const available = new Map([['a', 2]]);
    expect(
      findShortages(
        [
          { productId: 'a', quantity: 3 },
          { productId: 'x', quantity: 1 },
        ],
        available,
      ),
    ).toEqual([
      { productId: 'a', requested: 3, available: 2 },
      { productId: 'x', requested: 1, available: 0 },
    ]);
  });

  it('throws CONFLICT with per-product details', () => {
    expect(() =>
      assertInStock([{ productId: 'a', quantity: 5 }], new Map([['a', 1]])),
    ).toThrowError(
      expect.objectContaining({ code: 'CONFLICT', details: { a: ['Stok tersisa 1'] } }),
    );
    expect(() =>
      assertInStock([{ productId: 'a', quantity: 1 }], new Map([['a', 1]])),
    ).not.toThrow();
  });
});
