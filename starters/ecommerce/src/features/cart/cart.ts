/**
 * Cart storage: a DB cart identified by an httpOnly cookie (works for guests and members).
 * Read helpers are safe in Server Components; getOrCreateCartId() sets a cookie, so call it
 * only from server actions or route handlers.
 */
import { cookies } from 'next/headers';
import { z } from 'zod';
import { db } from '@/lib/db';
import { store } from '@/lib/store';
import { computeTotals, type Totals } from './pricing';

const COOKIE = 'cart_id';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export async function getCartId(): Promise<string | null> {
  const value = (await cookies()).get(COOKIE)?.value;
  return value && z.uuid().safeParse(value).success ? value : null;
}

export async function getOrCreateCartId(): Promise<string> {
  const existing = await getCartId();
  if (existing && (await db.cart.findUnique({ where: { id: existing }, select: { id: true } }))) {
    return existing;
  }
  const cart = await db.cart.create({ data: {}, select: { id: true } });
  (await cookies()).set(COOKIE, cart.id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE,
  });
  return cart.id;
}

export interface CartLineView {
  productId: string;
  quantity: number;
  name: string;
  slug: string;
  imageUrl: string | null;
  unitPrice: number;
  lineTotal: number;
  stock: number;
  isActive: boolean;
}

export async function getCart(): Promise<{ lines: CartLineView[]; totals: Totals }> {
  const cartId = await getCartId();
  const items = cartId
    ? await db.cartItem.findMany({
        where: { cartId },
        orderBy: { id: 'asc' },
        select: {
          productId: true,
          quantity: true,
          product: {
            select: {
              name: true,
              slug: true,
              imageUrl: true,
              price: true,
              stock: true,
              isActive: true,
            },
          },
        },
      })
    : [];
  const lines = items.map(({ productId, quantity, product }) => ({
    productId,
    quantity,
    name: product.name,
    slug: product.slug,
    imageUrl: product.imageUrl,
    unitPrice: product.price,
    lineTotal: product.price * quantity,
    stock: product.stock,
    isActive: product.isActive,
  }));
  return { lines, totals: computeTotals(lines, store.shipping) };
}

export async function getCartCount(): Promise<number> {
  const cartId = await getCartId();
  if (!cartId) return 0;
  const result = await db.cartItem.aggregate({ where: { cartId }, _sum: { quantity: true } });
  return result._sum.quantity ?? 0;
}
