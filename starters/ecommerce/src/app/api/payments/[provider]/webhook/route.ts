/**
 * Payment gateway notifications: POST /api/payments/<provider>/webhook
 * Register this URL in the gateway dashboard. The provider verifies the signature in
 * parseWebhook(); the order service applies the event idempotently.
 * Responses: 200 processed/duplicate/ignored · 401 bad signature · 409 amount mismatch.
 */
import { apiSuccess, handleApi } from '@webscale/core/api';
import { AppError } from '@webscale/core/errors';
import type { NextRequest } from 'next/server';
import { orderService } from '@/features/orders/server';
import { payments } from '@/lib/payments';

export function POST(
  request: NextRequest,
  { params }: RouteContext<'/api/payments/[provider]/webhook'>,
) {
  return handleApi(async () => {
    const provider = payments.get((await params).provider);
    if (!provider.parseWebhook) throw AppError.notFound('Webhook');
    const event = await provider.parseWebhook(request);
    const result = await orderService.handlePaymentEvent(event);
    return apiSuccess({ result });
  });
}
