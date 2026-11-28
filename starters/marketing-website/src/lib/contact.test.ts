import { AppError } from '@webscale/core/errors';
import { describe, expect, it, vi } from 'vitest';
import {
  readContactRequest,
  resolveDelivery,
  submitContact,
  webhookDelivery,
  type ContactDelivery,
} from './contact';

const valid = {
  name: 'Siti Rahma',
  email: 'siti@example.com',
  phone: '0812 3456 7890',
  message: 'Saya ingin konsultasi desain kantor.',
};

const fakeDelivery = () => {
  const send = vi.fn<ContactDelivery['send']>().mockResolvedValue(undefined);
  return { send };
};

describe('submitContact', () => {
  it('validates, normalizes and delivers', async () => {
    const delivery = fakeDelivery();
    await expect(submitContact(valid, delivery)).resolves.toEqual({ delivered: true });
    expect(delivery.send).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'siti@example.com', phone: '+6281234567890' }),
    );
  });

  it('rejects invalid input with field errors', async () => {
    const delivery = fakeDelivery();
    const error = await submitContact({ ...valid, email: 'x', message: 'hi' }, delivery).catch(
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).details).toHaveProperty('email');
    expect((error as AppError).details).toHaveProperty('message');
    expect(delivery.send).not.toHaveBeenCalled();
  });

  it('silently drops honeypot submissions', async () => {
    const delivery = fakeDelivery();
    const result = await submitContact({ ...valid, website: 'http://spam' }, delivery);
    expect(result).toEqual({ delivered: false, reason: 'spam' });
    expect(delivery.send).not.toHaveBeenCalled();
  });
});

describe('webhookDelivery', () => {
  it('POSTs JSON to the webhook', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 200 }));
    await webhookDelivery('https://hooks.example/abc', fetchFn).send({
      name: 'A',
      email: 'a@b.co',
      message: '0123456789',
    });
    const [url, init] = fetchFn.mock.calls[0]!;
    expect(url).toBe('https://hooks.example/abc');
    expect(JSON.parse(String(init?.body))).toMatchObject({ type: 'contact_form', name: 'A' });
  });

  it('maps failures to EXTERNAL_SERVICE_ERROR', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 500 }));
    await expect(
      webhookDelivery('https://hooks.example/abc', fetchFn).send({
        name: 'A',
        email: 'a@b.co',
        message: '0123456789',
      }),
    ).rejects.toMatchObject({ code: 'EXTERNAL_SERVICE_ERROR' });
  });
});

describe('resolveDelivery', () => {
  it('fails in production without a webhook instead of losing leads', async () => {
    const delivery = resolveDelivery({ isDev: false });
    await expect(
      delivery.send({ name: 'A', email: 'a@b.co', message: '0123456789' }),
    ).rejects.toMatchObject({ code: 'EXTERNAL_SERVICE_ERROR' });
  });
});

describe('readContactRequest', () => {
  it('reads form-encoded bodies', async () => {
    const body = new URLSearchParams({ name: 'A', email: 'a@b.co', phone: '' });
    const request = new Request('http://x', { method: 'POST', body });
    expect(await readContactRequest(request)).toEqual({ name: 'A', email: 'a@b.co' });
  });

  it('rejects malformed JSON', async () => {
    const request = new Request('http://x', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{bad',
    });
    await expect(readContactRequest(request)).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });
});
