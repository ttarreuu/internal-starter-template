'use server';

import { formDataToObject, parseInput } from '@webscale/core/validation';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  safeRedirectPath,
  signInSchema,
  signUpSchema,
} from '@webscale/modules/auth';
import { redirect } from 'next/navigation';
import { env } from '@/env';
import { actionError, actionOk, type ActionState } from '@/lib/action';
import { getAuthProvider } from '@/lib/supabase';

export async function signInAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const next = safeRedirectPath(formData.get('next')?.toString(), '/account/orders');
  try {
    const { email, password } = parseInput(signInSchema, formDataToObject(formData));
    await (await getAuthProvider()).signInWithPassword(email, password);
  } catch (error) {
    return actionError(error);
  }
  redirect(next);
}

export async function signUpAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let needsConfirmation: boolean;
  try {
    const input = parseInput(signUpSchema, formDataToObject(formData));
    ({ needsConfirmation } = await (
      await getAuthProvider()
    ).signUp({
      ...input,
      emailRedirectTo: `${env().NEXT_PUBLIC_APP_URL}/auth/confirm?next=/account/orders`,
    }));
  } catch (error) {
    return actionError(error);
  }
  if (!needsConfirmation) redirect('/account/orders');
  return actionOk('Cek email Anda untuk mengonfirmasi akun.');
}

export async function forgotPasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const { email } = parseInput(forgotPasswordSchema, formDataToObject(formData));
    await (
      await getAuthProvider()
    ).sendPasswordReset(email, `${env().NEXT_PUBLIC_APP_URL}/auth/confirm?next=/reset-password`);
  } catch (error) {
    return actionError(error);
  }
  // Same message whether or not the email exists (prevents account enumeration).
  return actionOk('Jika email terdaftar, link reset password sudah dikirim.');
}

export async function resetPasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const { password } = parseInput(resetPasswordSchema, formDataToObject(formData));
    await (await getAuthProvider()).updatePassword(password);
  } catch (error) {
    return actionError(error);
  }
  redirect('/account/orders');
}
