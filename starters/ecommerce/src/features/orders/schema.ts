import { schemas } from '@webscale/core/validation';
import { z } from 'zod';
import { OrderStatus } from '@/generated/prisma/enums';

export const shippingAddressSchema = z.object({
  address: schemas.nonEmpty.max(300),
  city: schemas.nonEmpty.max(100),
  province: schemas.nonEmpty.max(100),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/, 'Kode pos 5 digit'),
  notes: z.string().trim().max(300).optional(),
});

export const checkoutSchema = shippingAddressSchema.extend({
  customerName: schemas.nonEmpty.max(100),
  email: schemas.email,
  phone: schemas.phoneId,
  paymentProvider: schemas.nonEmpty,
});

export const statusUpdateSchema = z.object({
  status: z.enum(OrderStatus),
  trackingNumber: z.string().trim().max(100).optional(),
});

export const orderQuerySchema = schemas.pagination.extend({
  q: z.string().trim().max(100).optional(),
  status: z.enum(OrderStatus).optional(),
});

export type CheckoutInput = z.output<typeof checkoutSchema>;
export type ShippingAddress = z.output<typeof shippingAddressSchema>;
