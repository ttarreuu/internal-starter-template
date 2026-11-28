/**
 * Server action result shape, consumed by forms through useActionState.
 *
 *   export async function saveThing(_prev: ActionState, formData: FormData): Promise<ActionState> {
 *     try {
 *       const user = await requireUser();
 *       await thingService.create(user, parseInput(thingSchema, formDataToObject(formData)));
 *     } catch (error) {
 *       return actionError(error);
 *     }
 *     redirect('/things');
 *   }
 */
import { toAppError, type FieldErrors } from '@webscale/core/errors';
import { unstable_rethrow } from 'next/navigation';

export type ActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: FieldErrors;
} | null;

export function actionOk(message?: string): ActionState {
  return { ok: true, message };
}

/** Converts a thrown error to ActionState. Lets Next.js redirect/notFound errors through. */
export function actionError(error: unknown): ActionState {
  unstable_rethrow(error);
  const appError = toAppError(error);
  if (!appError.isClientError) console.error('[action]', appError.cause ?? appError);
  return { ok: false, message: appError.message, fieldErrors: appError.details };
}
