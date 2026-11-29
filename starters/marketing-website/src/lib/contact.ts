/**
 * Contact form: validation, spam check and delivery.
 * Framework-free so it can be unit-tested; wired up in src/app/api/contact/route.ts.
 */
import { AppError } from '@webscale/core/errors';
import { formDataToObject, parseInput, schemas } from '@webscale/core/validation';
import { z } from 'zod';

/** Name of the hidden honeypot input. Humans leave it empty; naive bots fill it. */
export const HONEYPOT_FIELD = 'website';

export const contactSchema = z.object({
  name: schemas.nonEmpty.max(100),
  email: schemas.email,
  phone: schemas.phoneId.optional(),
  company: z.string().trim().max(100).optional(),
  service: z.string().trim().max(100).optional(),
  message: z.string().trim().min(10, 'Minimal 10 karakter').max(5000),
});

export type ContactMessage = z.output<typeof contactSchema>;

/** Where submissions go. Add an implementation for email (Resend, SMTP), CRM, etc. */
export interface ContactDelivery {
  send(message: ContactMessage): Promise<void>;
}

/** POSTs the submission as JSON. Works with Make, n8n, Zapier, Apps Script or a custom API. */
export function webhookDelivery(url: string, fetchFn: typeof fetch = fetch): ContactDelivery {
  return {
    async send(message) {
      let response: Response;
      try {
        response = await fetchFn(url, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            type: 'contact_form',
            submittedAt: new Date().toISOString(),
            ...message,
          }),
          signal: AbortSignal.timeout(10_000),
        });
      } catch (cause) {
        throw AppError.external('Contact webhook', cause);
      }
      if (!response.ok) {
        throw AppError.external('Contact webhook', new Error(`HTTP ${response.status}`));
      }
    },
  };
}

export const consoleDelivery: ContactDelivery = {
  async send(message) {
    console.info('[contact] submission (dev only, not delivered):', message);
  },
};

/** Webhook if configured; console in dev; otherwise fail loudly rather than lose leads. */
export function resolveDelivery(config: { webhookUrl?: string; isDev: boolean }): ContactDelivery {
  if (config.webhookUrl) return webhookDelivery(config.webhookUrl);
  if (config.isDev) return consoleDelivery;
  return {
    async send() {
      throw AppError.external(
        'Contact delivery',
        new Error('CONTACT_WEBHOOK_URL is not set in production'),
      );
    },
  };
}

/** Accepts JSON or form-encoded bodies. */
export async function readContactRequest(request: Request): Promise<Record<string, unknown>> {
  const contentType = request.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      const body: unknown = await request.json();
      if (body && typeof body === 'object') return body as Record<string, unknown>;
    } catch {
      // fall through
    }
    throw AppError.badRequest('Request body must be a JSON object');
  }
  return formDataToObject(await request.formData());
}

export type SubmitResult = { delivered: true } | { delivered: false; reason: 'spam' };

export async function submitContact(
  input: Record<string, unknown>,
  delivery: ContactDelivery,
): Promise<SubmitResult> {
  const honeypot = input[HONEYPOT_FIELD];
  if (typeof honeypot === 'string' && honeypot.trim() !== '') {
    // Pretend success so bots don't learn to skip the field.
    return { delivered: false, reason: 'spam' };
  }
  const message = parseInput(contactSchema, input);
  await delivery.send(message);
  return { delivered: true };
}

const FORM_CONTENT_TYPES = [
  'application/x-www-form-urlencoded',
  'multipart/form-data',
  'text/plain',
];

/**
 * CSRF guard for form posts: browsers can submit forms cross-site without CORS, so a form-encoded
 * POST must come from this site (Origin host = request host). JSON requests need a CORS
 * preflight for cross-site calls and are not affected.
 */
export function assertSameOriginForm(request: Request): void {
  const contentType = (request.headers.get('content-type') ?? '').toLowerCase();
  if (!FORM_CONTENT_TYPES.some((t) => contentType.startsWith(t))) return;
  const origin = request.headers.get('origin');
  const hosts = [request.headers.get('x-forwarded-host'), request.headers.get('host')]
    .flatMap((h) => h?.split(',') ?? [])
    .map((h) => h.trim().toLowerCase());
  let originHost: string | undefined;
  try {
    originHost = origin ? new URL(origin).host.toLowerCase() : undefined;
  } catch {
    originHost = undefined;
  }
  if (!originHost || !hosts.includes(originHost)) {
    throw AppError.forbidden('Cross-site form submissions are not allowed');
  }
}
