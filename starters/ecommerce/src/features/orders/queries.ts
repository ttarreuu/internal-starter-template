/** Order reads for pages. Access rules are applied here (owner, token, or staff). */
import { paginated, toSkipTake } from '@webscale/core/utils';
import type { OrderStatus } from '@/generated/prisma/enums';
import type { CurrentUser } from '@/lib/auth';
import { can } from '@/lib/auth';
import { db } from '@/lib/db';
import { tokensMatch } from './identifiers';
import type { ShippingAddress } from './schema';

const detailInclude = { items: { orderBy: { id: 'asc' as const } } };

export interface PaymentData {
  redirectUrl?: string;
  instructions?: { title: string; lines: string[] };
  expiresAt?: string;
}

/** Order page: visible to its owner, to staff, or to anyone holding the access token. */
export async function getOrderForViewer(
  number: string,
  user: CurrentUser | null,
  token: string | undefined,
) {
  const order = await db.order.findUnique({ where: { number }, include: detailInclude });
  if (!order) return null;
  const allowed =
    (user && order.userId === user.id) ||
    can(user, 'order:read') ||
    tokensMatch(order.accessToken, token);
  if (!allowed) return null;
  return {
    ...order,
    shippingAddress: order.shippingAddress as unknown as ShippingAddress,
    paymentData: order.paymentData as PaymentData | null,
  };
}

export async function listOrdersForCustomer(user: CurrentUser) {
  return db.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: { id: true, number: true, status: true, total: true, createdAt: true },
  });
}

export async function listOrdersForAdmin(query: {
  q?: string;
  status?: OrderStatus;
  page: number;
  pageSize: number;
}) {
  const where = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.q
      ? {
          OR: [
            { number: { contains: query.q, mode: 'insensitive' as const } },
            { email: { contains: query.q, mode: 'insensitive' as const } },
            { customerName: { contains: query.q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };
  const [items, total] = await db.$transaction([
    db.order.findMany({ where, orderBy: { createdAt: 'desc' }, ...toSkipTake(query) }),
    db.order.count({ where }),
  ]);
  return paginated(items, total, query);
}

export async function getOrderForAdmin(id: string) {
  const order = await db.order.findUnique({ where: { id }, include: detailInclude });
  if (!order) return null;
  return {
    ...order,
    shippingAddress: order.shippingAddress as unknown as ShippingAddress,
    paymentData: order.paymentData as PaymentData | null,
  };
}
