import { describe, expect, it } from 'vitest';
import { catalogQuerySchema, productInputSchema } from './schema';

const base = { name: 'Kopi Gayo', price: '85000', stock: '10' };

describe('productInputSchema', () => {
  it('coerces form values and reads checkboxes', () => {
    expect(productInputSchema.parse({ ...base, isActive: 'on' })).toMatchObject({
      price: 85_000,
      stock: 10,
      isActive: true,
      isFeatured: false,
    });
  });

  it('requires compareAtPrice to exceed price', () => {
    const result = productInputSchema.safeParse({ ...base, compareAtPrice: '80000' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['compareAtPrice']);
    expect(productInputSchema.safeParse({ ...base, compareAtPrice: '99000' }).success).toBe(true);
  });

  it('rejects zero prices and invalid slugs', () => {
    expect(productInputSchema.safeParse({ ...base, price: '0' }).success).toBe(false);
    expect(productInputSchema.safeParse({ ...base, slug: 'Bad Slug' }).success).toBe(false);
  });
});

describe('catalogQuerySchema', () => {
  it('defaults and bounds query params', () => {
    expect(catalogQuerySchema.parse({})).toEqual({ page: 1, pageSize: 12, sort: 'newest' });
    expect(catalogQuerySchema.safeParse({ sort: 'random' }).success).toBe(false);
  });
});
