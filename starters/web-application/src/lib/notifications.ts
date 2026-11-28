/**
 * Notification channels. In-app is always on. Add email/WhatsApp by implementing a channel
 * (see emailChannel in @webscale/modules/notification) and adding it to `channels`.
 */
import { consoleChannel, createNotifier, inAppChannel } from '@webscale/modules/notification';
import { db } from '@/lib/db';

const inApp = inAppChannel(async (n) => {
  await db.notification.create({
    data: { userId: n.userId, type: n.type, title: n.title, body: n.body, link: n.link },
  });
});

export const notifier = createNotifier({
  channels: process.env.NODE_ENV === 'development' ? [inApp, consoleChannel] : [inApp],
});
