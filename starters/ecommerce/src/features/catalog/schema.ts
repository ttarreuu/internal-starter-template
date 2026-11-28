import { schemas } from '@webscale/core/validation';
import { z } from 'zod';

/** HTML checkboxes send "on" when checked and nothing when unchecked. */
const checkbox = z.preprocess((v) => v === 'on' || v === 'true' || v === true, z.boolean());

export const productInputSchema = z
  .object({
    name: schemas.nonEmpty.max(150),
    /** Optional: generated from the name when empty. */
    slug: schemas.slug.max(160).optional(),
    description: z.string().trim().max(5000).optional(),
    sku: z.string().trim().max(64).optional(),
    price: z.coerce.number().int().positive('Harga harus lebih dari 0').max(1_000_000_000),
    compareAtPrice: z.coerce.number().int().positive().max(1_000_000_000).optional(),
    stock: z.coerce.number().int().min(0).max(1_000_000),
    imageUrl: z.url().optional(),
    categoryId: z.uuid().optional(),
    isActive: checkbox,
    isFeatured: checkbox,
  })
  .refine((p) => p.compareAtPrice === undefined || p.compareAtPrice > p.price, {
    message: 'Harga coret harus lebih besar dari harga jual',
    path: ['compareAtPrice'],
  });

export type ProductInput = z.output<typeof productInputSchema>;

export const catalogQuerySchema = schemas.pagination.extend({
  q: z.string().trim().max(100).optional(),
  category: schemas.slug.optional(),
  sort: z.enum(['newest', 'price-asc', 'price-desc']).default('newest'),
  pageSize: z.coerce.number().int().min(1).max(48).default(12),
});

export type CatalogQuery = z.output<typeof catalogQuerySchema>;
