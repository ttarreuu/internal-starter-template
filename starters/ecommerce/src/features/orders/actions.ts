'use server';

import { formDataToObject, parseInput } from '@webscale/core/validation';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { env } from '@/env';
import { actionError, actionOk, type ActionState } from '@/lib/action';
import { getCurrentUser, requireUser } from '@/lib/auth';
import { getCartId } from '../cart/cart';
import { checkoutSchema, statusUpdateSchema } from './schema';
import { orderService } from './server';

export async function placeOrderAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  let destination: string;
  try {
    const cartId = await getCartId();
    if (!cartId) return { ok: false, message: 'Keranjang belanja kosong' };
    const customer = parseInput(checkoutSchema, formDataToObject(formData));
    const user = await getCurrentUser();

    const orderUrl = (o: { number: string; accessToken: string }) =>
      `${env().NEXT_PUBLIC_APP_URL}/orders/${o.number}?token=${o.accessToken}`;
    const { order, session } = await orderService.placeOrder({
      cartId,
      user,
      customer,
      returnUrl: orderUrl,
    });
    destination = session.redirectUrl ?? orderUrl(order);
  } catch (error) {
    return actionError(error);
  }
  revalidatePath('/', 'layout');
  redirect(destination);
}

const idSchema = z.uuid();

export async function markPaidAction(orderId: string): Promise<ActionState> {
  try {
    const user = await requireUser();
    await orderService.markPaid(user, parseInput(idSchema, orderId));
  } catch (error) {
    return actionError(error);
  }
  revalidatePath('/admin/orders');
  return actionOk('Pembayaran dikonfirmasi');
}

export async function updateOrderStatusAction(
  orderId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await requireUser();
    const input = parseInput(statusUpdateSchema, formDataToObject(formData));
    await orderService.updateStatus(
      user,
      parseInput(idSchema, orderId),
      input.status,
      input.trackingNumber,
    );
  } catch (error) {
    return actionError(error);
  }
  revalidatePath('/admin/orders');
  return actionOk('Status diperbarui');
}
