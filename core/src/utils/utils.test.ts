import { describe, expect, it } from 'vitest';
import { formatMoney, minorToMajor, paginated, slugify, toSkipTake } from '.';

describe('slugify', () => {
  it('creates URL-safe slugs', () => {
    expect(slugify('Kopi Susu Gula Aren!')).toBe('kopi-susu-gula-aren');
    expect(slugify('  Café  Déjà Vu  ')).toBe('cafe-deja-vu');
  });
});

describe('money', () => {
  it('formats IDR (no minor units)', () => {
    // Intl uses a non-breaking space between symbol and amount.
    expect(formatMoney(15000).replace(/\s/g, ' ')).toBe('Rp 15.000');
  });
  it('formats USD cents', () => {
    expect(formatMoney(1999, 'USD', 'en-US')).toBe('$19.99');
    expect(minorToMajor(1999, 'USD')).toBe('19.99');
    expect(minorToMajor(15000, 'IDR')).toBe('15000');
  });
});

describe('pagination', () => {
  it('computes skip/take and page count', () => {
    expect(toSkipTake({ page: 3, pageSize: 20 })).toEqual({ skip: 40, take: 20 });
    expect(paginated(['a'], 41, { page: 1, pageSize: 20 }).totalPages).toBe(3);
    expect(paginated([], 0, { page: 1, pageSize: 20 }).totalPages).toBe(1);
  });
});
