/** Prisma implementation of OrderStore. */
import { AppError } from '@webscale/core/errors';
import type { Prisma, PrismaClient } from '@/generated/prisma/client';
import type { OrderStore } from './service';

const recordSelect = {
  id: true,
  number: true,
  accessToken: true,
  status: true,
  total: true,
  paymentProvider: true,
} as const;

export function prismaOrderStore(db: PrismaClient): OrderStore {
  return {
    async loadCartLines(cartId) {
      return db.cartItem.findMany({
        where: { cartId },
        select: {
          productId: true,
          quantity: true,
          product: { select: { name: true, sku: true, price: true, stock: true, isActive: true } },
        },
        orderBy: { id: 'asc' },
      });
    },

    async createOrder(order) {
      return db.$transaction(async (tx) => {
        for (const item of order.items) {
          // Atomic check-and-decrement: never oversells, even with concurrent checkouts.
          const { count } = await tx.product.updateMany({
            where: { id: item.productId, isActive: true, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (count === 0) {
            throw new AppError('CONFLICT', 'Stok tidak mencukupi', {
              details: { [item.productId]: ['Stok baru saja habis'] },
            });
          }
        }
        const { customer } = order;
        const created = await tx.order.create({
          data: {
            number: order.number,
            accessToken: order.accessToken,
            userId: order.userId,
            customerName: customer.customerName,
            email: customer.email,
            phone: customer.phone,
            shippingAddress: {
              address: customer.address,
              city: customer.city,
              province: customer.province,
              postalCode: customer.postalCode,
              ...(customer.notes ? { notes: customer.notes } : {}),
            },
            subtotal: order.subtotal,
            shippingCost: order.shippingCost,
            total: order.total,
            currency: order.currency,
            paymentProvider: customer.paymentProvider,
            items: {
              create: order.items.map((i) => ({ ...i, lineTotal: i.unitPrice * i.quantity })),
            },
          },
          select: recordSelect,
        });
        await tx.cartItem.deleteMany({ where: { cartId: order.cartId } });
        return created;
      });
    },

    async setPayment(orderId, session) {
      await db.order.update({
        where: { id: orderId },
        data: {
          paymentRef: session.reference,
          paymentData: {
            ...(session.redirectUrl ? { redirectUrl: session.redirectUrl } : {}),
            ...(session.instructions ? { instructions: session.instructions } : {}),
            ...(session.expiresAt ? { expiresAt: session.expiresAt.toISOString() } : {}),
          },
        },
      });
    },

    findById: (id) => db.order.findUnique({ where: { id }, select: recordSelect }),

    findByPaymentRef: (provider, reference) =>
      db.order.findFirst({
        where: { paymentProvider: provider, paymentRef: reference },
        select: recordSelect,
      }),

    async transition(orderId, from, to, data = {}) {
      const { count } = await db.order.updateMany({
        where: { id: orderId, status: from },
        data: { status: to, ...data },
      });
      return count === 1;
    },

    async restock(orderId) {
      const items = await db.orderItem.findMany({
        where: { orderId, productId: { not: null } },
        select: { productId: true, quantity: true },
      });
      await db.$transaction(
        items.map((i) =>
          db.product.update({
            where: { id: i.productId! },
            data: { stock: { increment: i.quantity } },
          }),
        ),
      );
    },

    async recordPaymentEvent(event, orderId) {
      const { count } = await db.paymentEvent.createMany({
        data: {
          provider: event.provider,
          eventId: event.eventId,
          orderId,
          status: event.status,
          amount: event.amount,
          payload: event.raw as Prisma.InputJsonValue,
        },
        skipDuplicates: true,
      });
      return count === 1;
    },
  };
}
