/** Product management for staff. Permission-checked and audited. */
import { AppError } from '@webscale/core/errors';
import { paginated, slugify, toSkipTake } from '@webscale/core/utils';
import { diffChanges } from '@webscale/modules/audit-log';
import { Prisma } from '@/generated/prisma/client';
import { audit } from '@/lib/audit';
import type { CurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { rbac } from '@/lib/rbac';
import type { ProductInput } from './schema';

function toData(input: ProductInput) {
  return {
    name: input.name,
    slug: input.slug ?? slugify(input.name),
    description: input.description ?? null,
    sku: input.sku ?? null,
    price: input.price,
    compareAtPrice: input.compareAtPrice ?? null,
    stock: input.stock,
    imageUrl: input.imageUrl ?? null,
    categoryId: input.categoryId ?? null,
    isActive: input.isActive,
    isFeatured: input.isFeatured,
  };
}

/** Unique violations (slug, sku) → friendly field errors. */
function mapUniqueError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    const fields = String((error.meta as { target?: unknown })?.target ?? '');
    const field = fields.includes('sku') ? 'sku' : 'slug';
    throw AppError.validation({ [field]: [`${field.toUpperCase()} sudah dipakai produk lain`] });
  }
  throw error;
}

export async function listProductsForAdmin(
  actor: CurrentUser,
  query: { q?: string; page: number; pageSize: number },
) {
  rbac.assert(actor.role, 'product:manage');
  const where: Prisma.ProductWhereInput = query.q
    ? {
        OR: [
          { name: { contains: query.q, mode: 'insensitive' } },
          { sku: { contains: query.q, mode: 'insensitive' } },
        ],
      }
    : {};
  const [items, total] = await db.$transaction([
    db.product.findMany({
      where,
      include: { category: { select: { name: true } } },
      orderBy: { updatedAt: 'desc' },
      ...toSkipTake(query),
    }),
    db.product.count({ where }),
  ]);
  return paginated(items, total, query);
}

export async function getProductForAdmin(actor: CurrentUser, id: string) {
  rbac.assert(actor.role, 'product:manage');
  const product = await db.product.findUnique({ where: { id } });
  if (!product) throw AppError.notFound('Product');
  return product;
}

export async function createProduct(actor: CurrentUser, input: ProductInput) {
  rbac.assert(actor.role, 'product:manage');
  const product = await db.product.create({ data: toData(input) }).catch(mapUniqueError);
  await audit.log({
    actorId: actor.id,
    action: 'product.created',
    entity: 'product',
    entityId: product.id,
    metadata: { name: product.name, price: product.price, stock: product.stock },
  });
  return product;
}

export async function updateProduct(actor: CurrentUser, id: string, input: ProductInput) {
  const existing = await getProductForAdmin(actor, id);
  const data = toData(input);
  const changes = diffChanges(existing, data);
  if (Object.keys(changes).length === 0) return existing;
  const product = await db.product.update({ where: { id }, data }).catch(mapUniqueError);
  await audit.log({
    actorId: actor.id,
    action: 'product.updated',
    entity: 'product',
    entityId: id,
    metadata: { changes },
  });
  return product;
}
