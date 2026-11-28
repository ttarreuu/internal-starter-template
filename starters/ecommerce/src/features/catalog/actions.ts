'use server';

import { formDataToObject, parseInput } from '@webscale/core/validation';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { actionError, type ActionState } from '@/lib/action';
import { requireUser } from '@/lib/auth';
import { createProduct, updateProduct } from './admin';
import { productInputSchema } from './schema';

export async function createProductAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await requireUser();
    await createProduct(user, parseInput(productInputSchema, formDataToObject(formData)));
  } catch (error) {
    return actionError(error);
  }
  revalidatePath('/', 'layout');
  redirect('/admin/products');
}

export async function updateProductAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await requireUser();
    await updateProduct(user, id, parseInput(productInputSchema, formDataToObject(formData)));
  } catch (error) {
    return actionError(error);
  }
  revalidatePath('/', 'layout');
  redirect('/admin/products');
}
