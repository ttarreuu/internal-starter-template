import { describe, expect, it, vi } from 'vitest';
import { createNotifier, emailChannel, inAppChannel, type NotificationChannel } from '.';

const n = { userId: 'u1', type: 'test', title: 'Hello', body: 'World', link: '/x' };

describe('createNotifier', () => {
  it('sends to all channels by default', async () => {
    const store = vi.fn().mockResolvedValue(undefined);
    const results = await createNotifier({ channels: [inAppChannel(store)] }).notify(n);
    expect(store).toHaveBeenCalledWith(n);
    expect(results).toEqual([{ channel: 'in-app', ok: true }]);
  });

  it('isolates channel failures', async () => {
    const broken: NotificationChannel = { name: 'sms', send: () => Promise.reject(new Error('x')) };
    const store = vi.fn().mockResolvedValue(undefined);
    const notifier = createNotifier({ channels: [broken, inAppChannel(store)], onError: () => {} });
    const results = await notifier.notify(n);
    expect(results.map((r) => [r.channel, r.ok])).toEqual([
      ['sms', false],
      ['in-app', true],
    ]);
    expect(store).toHaveBeenCalled();
  });

  it('honours explicit channel selection and rejects unknown names', async () => {
    const store = vi.fn().mockResolvedValue(undefined);
    const other = { name: 'other', send: vi.fn().mockResolvedValue(undefined) };
    const notifier = createNotifier({ channels: [inAppChannel(store), other] });
    await notifier.notify(n, ['other']);
    expect(store).not.toHaveBeenCalled();
    await expect(notifier.notify(n, ['nope'])).rejects.toThrow('Unknown notification channel');
  });
});

describe('emailChannel', () => {
  it('builds the message with an absolute link', async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    await emailChannel({
      resolveEmail: async () => 'a@b.co',
      send,
      appUrl: 'https://app.example/',
    }).send(n);
    expect(send).toHaveBeenCalledWith({
      to: 'a@b.co',
      subject: 'Hello',
      text: 'World\n\nhttps://app.example/x',
    });
  });

  it('skips users without an email', async () => {
    const send = vi.fn();
    await emailChannel({ resolveEmail: async () => null, send }).send(n);
    expect(send).not.toHaveBeenCalled();
  });
});
