/**
 * Order rules: checkout, payment notifications, fulfilment. Pure: storage, payments and audit
 * are injected (wired in ./server.ts), so every rule here is unit-tested without a database.
 */
import { AppError } from '@webscale/core/errors';
import type { AuditLogger } from '@webscale/modules/audit-log';
import { assertInStock } from '@webscale/modules/inventory';
import {
  assertAmountMatches,
  type PaymentEvent,
  type PaymentRegistry,
  type PaymentSession,
} from '@webscale/modules/payment';
import type { OrderStatus } from '@/generated/prisma/enums';
import type { CurrentUser } from '@/lib/auth';
import { rbac } from '@/lib/rbac';
import { computeTotals, type ShippingRule } from '../cart/pricing';
import type { CheckoutInput } from './schema';
import { canTransition, RESTOCK_ON_CANCEL } from './status';

export interface CartLineForCheckout {
  productId: string;
  quantity: number;
  product: { name: string; sku: string | null; price: number; stock: number; isActive: boolean };
}

export interface NewOrder {
  cartId: string;
  number: string;
  accessToken: string;
  userId: string | null;
  customer: CheckoutInput;
  items: {
    productId: string;
    name: string;
    sku: string | null;
    unitPrice: number;
    quantity: number;
  }[];
  subtotal: number;
  shippingCost: number;
  total: number;
  currency: string;
}

export interface OrderRecord {
  id: string;
  number: string;
  accessToken: string;
  status: OrderStatus;
  total: number;
  paymentProvider: string;
}

export interface OrderStore {
  loadCartLines(cartId: string): Promise<CartLineForCheckout[]>;
  /** Atomically: decrement stock (CONFLICT if short), create order + items, empty the cart. */
  createOrder(order: NewOrder): Promise<OrderRecord>;
  setPayment(orderId: string, session: PaymentSession): Promise<void>;
  findById(id: string): Promise<OrderRecord | null>;
  findByPaymentRef(provider: string, reference: string): Promise<OrderRecord | null>;
  /** Optimistic update: only applies when the current status is still `from`. Returns false otherwise. */
  transition(
    orderId: string,
    from: OrderStatus,
    to: OrderStatus,
    data?: { paidAt?: Date; trackingNumber?: string },
  ): Promise<boolean>;
  restock(orderId: string): Promise<void>;
  /** Log a gateway notification. Returns false if this eventId was already recorded. */
  recordPaymentEvent(event: PaymentEvent, orderId: string | null): Promise<boolean>;
}

export interface OrderServiceDeps {
  store: OrderStore;
  payments: PaymentRegistry;
  audit: AuditLogger;
  shipping: ShippingRule;
  currency: string;
  maxQuantityPerItem: number;
  generateNumber: () => string;
  generateToken: () => string;
  now?: () => Date;
}

export function createOrderService(deps: OrderServiceDeps) {
  const { store, payments, audit } = deps;
  const now = deps.now ?? (() => new Date());

  async function cancel(order: OrderRecord, actorId: string | null, reason: string) {
    // Capture before the transition: the store may update the record in place.
    const from = order.status;
    if (!canTransition(from, 'CANCELLED')) {
      throw AppError.conflict('Pesanan ini tidak dapat dibatalkan');
    }
    const applied = await store.transition(order.id, from, 'CANCELLED');
    if (!applied) throw AppError.conflict('Status pesanan sudah berubah. Muat ulang halaman.');
    if (RESTOCK_ON_CANCEL.includes(from)) await store.restock(order.id);
    await audit.log({
      actorId,
      action: 'order.cancelled',
      entity: 'order',
      entityId: order.id,
      metadata: { from, reason },
    });
  }

  async function loadOrder(id: string) {
    const order = await store.findById(id);
    if (!order) throw AppError.notFound('Order');
    return order;
  }

  return {
    async placeOrder(input: {
      cartId: string;
      user: CurrentUser | null;
      customer: CheckoutInput;
      returnUrl: (order: OrderRecord) => string;
    }): Promise<{ order: OrderRecord; session: PaymentSession }> {
      const provider = payments.get(input.customer.paymentProvider);
      const lines = await store.loadCartLines(input.cartId);
      if (lines.length === 0) throw AppError.badRequest('Keranjang belanja kosong');

      const unavailable = lines.filter((l) => !l.product.isActive);
      if (unavailable.length) {
        throw new AppError('CONFLICT', 'Beberapa produk sudah tidak tersedia', {
          details: Object.fromEntries(unavailable.map((l) => [l.productId, ['Tidak tersedia']])),
        });
      }
      const tooMany = lines.filter((l) => l.quantity > deps.maxQuantityPerItem);
      if (tooMany.length) {
        throw AppError.validation(
          Object.fromEntries(
            tooMany.map((l) => [l.productId, [`Maksimal ${deps.maxQuantityPerItem} per produk`]]),
          ),
        );
      }
      // Friendly pre-check; the authoritative check is the atomic decrement in createOrder.
      assertInStock(lines, new Map(lines.map((l) => [l.productId, l.product.stock])));

      // Prices always come from the database, never from the client.
      const items = lines.map((l) => ({
        productId: l.productId,
        name: l.product.name,
        sku: l.product.sku,
        unitPrice: l.product.price,
        quantity: l.quantity,
      }));
      const totals = computeTotals(items, deps.shipping);

      const order = await store.createOrder({
        cartId: input.cartId,
        number: deps.generateNumber(),
        accessToken: deps.generateToken(),
        userId: input.user?.id ?? null,
        customer: input.customer,
        items,
        subtotal: totals.subtotal,
        shippingCost: totals.shippingCost,
        total: totals.total,
        currency: deps.currency,
      });

      let session: PaymentSession;
      try {
        session = await provider.createPayment({
          orderId: order.id,
          orderNumber: order.number,
          amount: order.total,
          currency: deps.currency,
          customer: {
            name: input.customer.customerName,
            email: input.customer.email,
            phone: input.customer.phone,
          },
          items: items.map(({ name, quantity, unitPrice }) => ({ name, quantity, unitPrice })),
          returnUrl: input.returnUrl(order),
        });
      } catch (error) {
        // Don't leave stock reserved for an order the customer can't pay.
        await cancel(order, null, 'payment_creation_failed');
        throw error;
      }
      await store.setPayment(order.id, session);
      await audit.log({
        actorId: input.user?.id ?? null,
        action: 'order.placed',
        entity: 'order',
        entityId: order.id,
        metadata: { number: order.number, total: order.total, provider: provider.name },
      });
      return { order, session };
    },

    /**
     * Applies a verified gateway notification. Safe to call repeatedly: transitions are
     * optimistic (PENDING_PAYMENT → PAID happens once) and events are logged by unique id.
     */
    async handlePaymentEvent(event: PaymentEvent): Promise<'applied' | 'ignored' | 'duplicate'> {
      const order = await store.findByPaymentRef(event.provider, event.reference);
      if (!order) {
        await store.recordPaymentEvent(event, null);
        return 'ignored';
      }

      let applied = false;
      if (event.status === 'paid' && order.status === 'PENDING_PAYMENT') {
        assertAmountMatches(event, order.total);
        applied = await store.transition(order.id, 'PENDING_PAYMENT', 'PAID', {
          paidAt: event.occurredAt,
        });
        if (applied) {
          await audit.log({
            actorId: null,
            action: 'order.paid',
            entity: 'order',
            entityId: order.id,
            metadata: { provider: event.provider, eventId: event.eventId },
          });
        }
      } else if (
        (event.status === 'expired' || event.status === 'failed') &&
        order.status === 'PENDING_PAYMENT'
      ) {
        await cancel(order, null, `payment_${event.status}`);
        applied = true;
      }

      const isNew = await store.recordPaymentEvent(event, order.id);
      if (!isNew) return 'duplicate';
      return applied ? 'applied' : 'ignored';
    },

    /** Staff confirms a manual bank transfer. */
    async markPaid(actor: CurrentUser, orderId: string) {
      rbac.assert(actor.role, 'order:manage');
      const order = await loadOrder(orderId);
      if (order.status !== 'PENDING_PAYMENT')
        throw AppError.conflict('Pesanan tidak menunggu pembayaran');
      const applied = await store.transition(order.id, 'PENDING_PAYMENT', 'PAID', {
        paidAt: now(),
      });
      if (!applied) throw AppError.conflict('Status pesanan sudah berubah. Muat ulang halaman.');
      await audit.log({
        actorId: actor.id,
        action: 'order.paid',
        entity: 'order',
        entityId: order.id,
        metadata: { manual: true },
      });
    },

    async updateStatus(
      actor: CurrentUser,
      orderId: string,
      to: OrderStatus,
      trackingNumber?: string,
    ) {
      rbac.assert(actor.role, 'order:manage');
      const order = await loadOrder(orderId);
      const from = order.status;
      if (to === 'CANCELLED') return cancel(order, actor.id, 'staff');
      if (to === 'PAID') throw AppError.badRequest('Gunakan "Konfirmasi pembayaran"');
      if (!canTransition(from, to)) {
        throw AppError.conflict(`Tidak bisa mengubah status dari ${from} ke ${to}`);
      }
      if (to === 'SHIPPED' && !trackingNumber) {
        throw AppError.validation({ trackingNumber: ['Nomor resi wajib diisi'] });
      }
      const applied = await store.transition(order.id, from, to, { trackingNumber });
      if (!applied) throw AppError.conflict('Status pesanan sudah berubah. Muat ulang halaman.');
      await audit.log({
        actorId: actor.id,
        action: 'order.status_changed',
        entity: 'order',
        entityId: order.id,
        metadata: { from, to, ...(trackingNumber ? { trackingNumber } : {}) },
      });
    },
  };
}

export type OrderService = ReturnType<typeof createOrderService>;
