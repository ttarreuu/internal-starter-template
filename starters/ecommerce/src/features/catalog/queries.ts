/** Storefront reads. Only active products are ever returned here. */
import { paginated, toSkipTake } from '@webscale/core/utils';
import { cache } from 'react';
import type { Prisma } from '@/generated/prisma/client';
import { db } from '@/lib/db';
import type { CatalogQuery } from './schema';

export const productCardSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  compareAtPrice: true,
  imageUrl: true,
  stock: true,
} as const;

export type ProductCardData = Prisma.ProductGetPayload<{ select: typeof productCardSelect }>;

const ORDER_BY: Record<CatalogQuery['sort'], Prisma.ProductOrderByWithRelationInput> = {
  newest: { createdAt: 'desc' },
  'price-asc': { price: 'asc' },
  'price-desc': { price: 'desc' },
};

export async function listProducts(query: CatalogQuery) {
  const where: Prisma.ProductWhereInput = {
    isActive: true,
    ...(query.category ? { category: { slug: query.category } } : {}),
    ...(query.q ? { name: { contains: query.q, mode: 'insensitive' } } : {}),
  };
  const [items, total] = await db.$transaction([
    db.product.findMany({
      where,
      select: productCardSelect,
      orderBy: ORDER_BY[query.sort],
      ...toSkipTake(query),
    }),
    db.product.count({ where }),
  ]);
  return paginated(items, total, query);
}

export function listFeaturedProducts(limit = 8) {
  return db.product.findMany({
    where: { isActive: true, isFeatured: true },
    select: productCardSelect,
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

/** Cached per request: generateMetadata and the page share one query. */
export const getProductBySlug = cache((slug: string) =>
  db.product.findFirst({
    where: { slug, isActive: true },
    include: { category: { select: { name: true, slug: true } } },
  }),
);

export function listCategories() {
  return db.category.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] });
}

export function listSitemapProducts() {
  return db.product.findMany({
    where: { isActive: true },
    select: { slug: true, updatedAt: true },
  });
}
