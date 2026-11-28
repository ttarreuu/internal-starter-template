/**
 * POST /api/contact. The only server-rendered route.
 * JSON clients (Accept: application/json) get the core API envelope;
 * plain form posts get a 303 redirect.
 */
import type { APIRoute } from 'astro';
import { CONTACT_WEBHOOK_URL } from 'astro:env/server';
import { apiError, apiSuccess } from '@webscale/core/api';
import { readContactRequest, resolveDelivery, submitContact } from '@/lib/contact';

export const prerender = false;

const delivery = resolveDelivery({ webhookUrl: CONTACT_WEBHOOK_URL, isDev: import.meta.env.DEV });

export const POST: APIRoute = async ({ request, redirect }) => {
  const wantsJson = request.headers.get('accept')?.includes('application/json') ?? false;
  try {
    await submitContact(await readContactRequest(request), delivery);
    return wantsJson ? apiSuccess({ received: true }) : redirect('/thank-you', 303);
  } catch (error) {
    if (wantsJson) return apiError(error);
    console.error('[contact] submission failed', error);
    return redirect('/contact?error=1#contact-form', 303);
  }
};
