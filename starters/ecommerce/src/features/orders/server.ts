import { audit } from '@/lib/audit';
import { db } from '@/lib/db';
import { payments } from '@/lib/payments';
import { store as storeConfig } from '@/lib/store';
import { generateAccessToken, generateOrderNumber } from './identifiers';
import { createOrderService } from './service';
import { prismaOrderStore } from './store';

export const orderService = createOrderService({
  store: prismaOrderStore(db),
  payments,
  audit,
  shipping: storeConfig.shipping,
  currency: storeConfig.currency,
  maxQuantityPerItem: storeConfig.maxQuantityPerItem,
  generateNumber: () => generateOrderNumber(),
  generateToken: generateAccessToken,
});
