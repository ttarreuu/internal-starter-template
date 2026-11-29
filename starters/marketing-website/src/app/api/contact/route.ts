/**
 * POST /api/contact. The only server-side route; every page is prerendered.
 * JSON clients (Accept: application/json) get the core API envelope;
 * plain form posts (no JS) get a 303 redirect.
 */
import { apiError, apiSuccess } from '@webscale/core/api';
import { env } from '@/env';
import {
  assertSameOriginForm,
  readContactRequest,
  resolveDelivery,
  submitContact,
} from '@/lib/contact';

const redirect = (location: string) => new Response(null, { status: 303, headers: { location } });

export async function POST(request: Request) {
  const wantsJson = request.headers.get('accept')?.includes('application/json') ?? false;
  try {
    assertSameOriginForm(request);
    const delivery = resolveDelivery({
      webhookUrl: env().CONTACT_WEBHOOK_URL,
      isDev: process.env.NODE_ENV === 'development',
    });
    await submitContact(await readContactRequest(request), delivery);
    return wantsJson ? apiSuccess({ received: true }) : redirect('/thank-you');
  } catch (error) {
    if (wantsJson) return apiError(error);
    console.error('[contact] submission failed', error);
    return redirect('/contact?error=1#contact-form');
  }
}
