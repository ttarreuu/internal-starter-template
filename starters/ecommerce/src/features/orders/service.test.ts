import { AppError } from '@webscale/core/errors';
import { createAuditLogger, memoryAuditStore } from '@webscale/modules/audit-log';
import {
  createPaymentRegistry,
  manualTransferProvider,
  type PaymentEvent,
  type PaymentProvider,
} from '@webscale/modules/payment';
import { beforeEach, describe, expect, it } from 'vitest';
import type { OrderStatus } from '@/generated/prisma/enums';
import type { CurrentUser } from '@/lib/auth';
import type { CheckoutInput } from './schema';
import {
  createOrderService,
  type CartLineForCheckout,
  type NewOrder,
  type OrderRecord,
  type OrderStore,
} from './service';

const staff: CurrentUser = {
  id: 'staff',
  email: 's@x.co',
  name: 'Staff',
  phone: null,
  role: 'STAFF',
};
const customerUser: CurrentUser = {
  id: 'cust',
  email: 'c@x.co',
  name: null,
  phone: null,
  role: 'CUSTOMER',
};

const checkout: CheckoutInput = {
  customerName: 'Siti',
  email: 'siti@x.co',
  phone: '+6281234567890',
  address: 'Jl. Merdeka 1',
  city: 'Bandung',
  province: 'Jawa Barat',
  postalCode: '40111',
  paymentProvider: 'manual-transfer',
};

/** In-memory store that mimics the atomic stock decrement of the Prisma implementation. */
function memoryStore() {
  const products = new Map([
    ['kopi', { name: 'Kopi Gayo 250g', sku: 'KG250', price: 85_000, stock: 5, isActive: true }],
    ['teh', { name: 'Teh Melati', sku: null, price: 30_000, stock: 1, isActive: true }],
  ]);
  const carts = new Map<string, { productId: string; quantity: number }[]>();
  const orders = new Map<string, OrderRecord & { items: NewOrder['items']; paymentRef?: string }>();
  const events = new Set<string>();

  const store: OrderStore = {
    async loadCartLines(cartId) {
      return (carts.get(cartId) ?? []).map((l): CartLineForCheckout => ({
        ...l,
        product: { ...products.get(l.productId)! },
      }));
    },
    async createOrder(order) {
      for (const item of order.items) {
        const p = products.get(item.productId)!;
        if (!p.isActive || p.stock < item.quantity) throw AppError.conflict('Stok tidak mencukupi');
      }
      for (const item of order.items) products.get(item.productId)!.stock -= item.quantity;
      const record = {
        id: `o${orders.size + 1}`,
        number: order.number,
        accessToken: order.accessToken,
        status: 'PENDING_PAYMENT' as OrderStatus,
        total: order.total,
        paymentProvider: order.customer.paymentProvider,
        items: order.items,
      };
      orders.set(record.id, record);
      carts.set(order.cartId, []);
      return record;
    },
    async setPayment(orderId, session) {
      orders.get(orderId)!.paymentRef = session.reference;
    },
    async findById(id) {
      return orders.get(id) ?? null;
    },
    async findByPaymentRef(provider, reference) {
      return (
        [...orders.values()].find(
          (o) => o.paymentProvider === provider && o.paymentRef === reference,
        ) ?? null
      );
    },
    async transition(orderId, from, to) {
      const order = orders.get(orderId)!;
      if (order.status !== from) return false;
      order.status = to;
      return true;
    },
    async restock(orderId) {
      for (const item of orders.get(orderId)!.items)
        products.get(item.productId)!.stock += item.quantity;
    },
    async recordPaymentEvent(event) {
      const key = `${event.provider}:${event.eventId}`;
      if (events.has(key)) return false;
      events.add(key);
      return true;
    },
  };
  return { store, products, carts, orders };
}

/** Fake gateway with webhooks, to exercise handlePaymentEvent. Test-only. */
const gateway: PaymentProvider = {
  name: 'gateway',
  label: 'Gateway',
  async createPayment(req) {
    return {
      provider: 'gateway',
      reference: `ref-${req.orderNumber}`,
      redirectUrl: 'https://pay.example',
    };
  },
};

let mem: ReturnType<typeof memoryStore>;
let audit: ReturnType<typeof memoryAuditStore>;
let service: ReturnType<typeof createOrderService>;
let seq = 0;

function build(providers: PaymentProvider[]) {
  return createOrderService({
    store: mem.store,
    payments: createPaymentRegistry(providers),
    audit: createAuditLogger(audit),
    shipping: { flatRate: 20_000, freeAbove: 500_000 },
    currency: 'IDR',
    maxQuantityPerItem: 10,
    generateNumber: () => `INV-TEST-${++seq}`,
    generateToken: () => 'token',
  });
}

beforeEach(() => {
  mem = memoryStore();
  audit = memoryAuditStore();
  service = build([
    manualTransferProvider({
      accounts: [{ bank: 'BCA', accountNumber: '1', accountName: 'Toko' }],
      formatAmount: String,
    }),
    gateway,
  ]);
});

const place = (overrides: Partial<CheckoutInput> = {}) =>
  service.placeOrder({
    cartId: 'cart1',
    user: customerUser,
    customer: { ...checkout, ...overrides },
    returnUrl: (o) => `https://shop.example/orders/${o.number}`,
  });

describe('placeOrder', () => {
  it('prices from the database, adds shipping, reserves stock and empties the cart', async () => {
    mem.carts.set('cart1', [{ productId: 'kopi', quantity: 2 }]);
    const { order, session } = await place();
    expect(order.total).toBe(2 * 85_000 + 20_000);
    expect(mem.products.get('kopi')!.stock).toBe(3);
    expect(mem.carts.get('cart1')).toEqual([]);
    expect(session.instructions?.lines.join(' ')).toContain('BCA');
    expect(audit.entries.at(-1)).toMatchObject({ action: 'order.placed', actorId: 'cust' });
  });

  it('rejects an empty cart', async () => {
    await expect(place()).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('rejects inactive products and insufficient stock', async () => {
    mem.carts.set('cart1', [{ productId: 'teh', quantity: 2 }]);
    await expect(place()).rejects.toMatchObject({
      code: 'CONFLICT',
      details: { teh: ['Stok tersisa 1'] },
    });

    mem.products.get('teh')!.isActive = false;
    mem.carts.set('cart1', [{ productId: 'teh', quantity: 1 }]);
    await expect(place()).rejects.toMatchObject({
      code: 'CONFLICT',
      details: { teh: ['Tidak tersedia'] },
    });
  });

  it('enforces the per-item quantity limit', async () => {
    mem.products.get('kopi')!.stock = 100;
    mem.carts.set('cart1', [{ productId: 'kopi', quantity: 11 }]);
    await expect(place()).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('rejects unknown payment providers before touching stock', async () => {
    mem.carts.set('cart1', [{ productId: 'kopi', quantity: 1 }]);
    await expect(place({ paymentProvider: 'bitcoin' })).rejects.toMatchObject({
      code: 'BAD_REQUEST',
    });
    expect(mem.products.get('kopi')!.stock).toBe(5);
  });

  it('cancels the order and restocks when the gateway fails', async () => {
    const failing: PaymentProvider = {
      ...gateway,
      createPayment: () => Promise.reject(new Error('down')),
    };
    service = build([failing]);
    mem.carts.set('cart1', [{ productId: 'kopi', quantity: 2 }]);
    await expect(place({ paymentProvider: 'gateway' })).rejects.toThrow('down');
    expect(mem.products.get('kopi')!.stock).toBe(5);
    expect([...mem.orders.values()][0]?.status).toBe('CANCELLED');
  });
});

describe('handlePaymentEvent', () => {
  const event = (overrides: Partial<PaymentEvent>): PaymentEvent => ({
    provider: 'gateway',
    eventId: 'evt-1',
    reference: 'ref-INV-TEST-1',
    status: 'paid',
    amount: 105_000,
    occurredAt: new Date(),
    raw: {},
    ...overrides,
  });

  beforeEach(async () => {
    seq = 0;
    mem.carts.set('cart1', [{ productId: 'kopi', quantity: 1 }]);
    await place({ paymentProvider: 'gateway' }); // total 85_000 + 20_000
  });

  it('marks the order paid exactly once', async () => {
    expect(await service.handlePaymentEvent(event({}))).toBe('applied');
    expect(await service.handlePaymentEvent(event({}))).toBe('duplicate');
    expect([...mem.orders.values()][0]?.status).toBe('PAID');
  });

  it('rejects amount mismatches without changing the order', async () => {
    await expect(service.handlePaymentEvent(event({ amount: 1_000 }))).rejects.toMatchObject({
      code: 'CONFLICT',
    });
    expect([...mem.orders.values()][0]?.status).toBe('PENDING_PAYMENT');
  });

  it('cancels and restocks on expiry', async () => {
    expect(await service.handlePaymentEvent(event({ status: 'expired', eventId: 'evt-2' }))).toBe(
      'applied',
    );
    expect([...mem.orders.values()][0]?.status).toBe('CANCELLED');
    expect(mem.products.get('kopi')!.stock).toBe(5);
  });

  it('ignores events for unknown references', async () => {
    expect(await service.handlePaymentEvent(event({ reference: 'nope' }))).toBe('ignored');
  });
});

describe('staff actions', () => {
  beforeEach(async () => {
    mem.carts.set('cart1', [{ productId: 'kopi', quantity: 1 }]);
    await place();
  });

  it('requires order:manage', async () => {
    await expect(service.markPaid(customerUser, 'o1')).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });

  it('runs the fulfilment flow and requires a tracking number to ship', async () => {
    await service.markPaid(staff, 'o1');
    await service.updateStatus(staff, 'o1', 'PROCESSING');
    await expect(service.updateStatus(staff, 'o1', 'SHIPPED')).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
    });
    await service.updateStatus(staff, 'o1', 'SHIPPED', 'JNE123');
    await service.updateStatus(staff, 'o1', 'COMPLETED');
    expect(mem.orders.get('o1')?.status).toBe('COMPLETED');
    const shipped = audit.entries.find((e) => e.metadata?.to === 'SHIPPED');
    expect(shipped?.metadata).toMatchObject({ from: 'PROCESSING', trackingNumber: 'JNE123' });
  });

  it('blocks invalid transitions and cancelling shipped orders', async () => {
    await expect(service.updateStatus(staff, 'o1', 'SHIPPED', 'X')).rejects.toMatchObject({
      code: 'CONFLICT',
    });
    await service.markPaid(staff, 'o1');
    await service.updateStatus(staff, 'o1', 'PROCESSING');
    await service.updateStatus(staff, 'o1', 'SHIPPED', 'JNE1');
    await expect(service.updateStatus(staff, 'o1', 'CANCELLED')).rejects.toMatchObject({
      code: 'CONFLICT',
    });
  });

  it('restocks when staff cancel a paid order', async () => {
    await service.markPaid(staff, 'o1');
    await service.updateStatus(staff, 'o1', 'CANCELLED');
    expect(mem.products.get('kopi')!.stock).toBe(5);
  });
});
