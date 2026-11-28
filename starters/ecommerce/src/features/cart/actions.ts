'use server';

import { AppError } from '@webscale/core/errors';
import { parseInput } from '@webscale/core/validation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { actionError, actionOk, type ActionState } from '@/lib/action';
import { db } from '@/lib/db';
import { store } from '@/lib/store';
import { getCartId, getOrCreateCartId } from './cart';

const lineSchema = z.object({
  productId: z.uuid(),
  quantity: z.coerce.number().int().min(0).max(store.maxQuantityPerItem),
});

async function assertPurchasable(productId: string, quantity: number) {
  const product = await db.product.findUnique({
    where: { id: productId },
    select: { isActive: true, stock: true },
  });
  if (!product?.isActive) throw AppError.notFound('Product');
  if (quantity > product.stock) {
    throw AppError.conflict(product.stock === 0 ? 'Stok habis' : `Stok tersisa ${product.stock}`);
  }
}

/** Adds `quantity` to the cart line (creating the cart if needed). */
export async function addToCartAction(productId: string, quantity = 1): Promise<ActionState> {
  try {
    const input = parseInput(lineSchema, { productId, quantity });
    const cartId = await getOrCreateCartId();
    const existing = await db.cartItem.findUnique({
      where: { cartId_productId: { cartId, productId: input.productId } },
      select: { quantity: true },
    });
    const next = Math.min((existing?.quantity ?? 0) + input.quantity, store.maxQuantityPerItem);
    await assertPurchasable(input.productId, next);
    await db.cartItem.upsert({
      where: { cartId_productId: { cartId, productId: input.productId } },
      create: { cartId, productId: input.productId, quantity: next },
      update: { quantity: next },
    });
  } catch (error) {
    return actionError(error);
  }
  revalidatePath('/', 'layout');
  return actionOk('Ditambahkan ke keranjang');
}

/** Sets the exact quantity; 0 removes the line. */
export async function updateCartLineAction(
  productId: string,
  quantity: number,
): Promise<ActionState> {
  try {
    const input = parseInput(lineSchema, { productId, quantity });
    const cartId = await getCartId();
    if (!cartId) return actionOk();
    if (input.quantity === 0) {
      await db.cartItem.deleteMany({ where: { cartId, productId: input.productId } });
    } else {
      await assertPurchasable(input.productId, input.quantity);
      await db.cartItem.updateMany({
        where: { cartId, productId: input.productId },
        data: { quantity: input.quantity },
      });
    }
  } catch (error) {
    return actionError(error);
  }
  revalidatePath('/', 'layout');
  return actionOk();
}
