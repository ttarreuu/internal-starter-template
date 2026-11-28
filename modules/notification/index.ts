/**
 * Notification dispatch over pluggable channels (in-app, email, WhatsApp, …).
 * One failing channel never blocks the others; results are returned per channel.
 */

export interface Notification {
  userId: string;
  /** Machine-readable kind, e.g. "user.role_changed". */
  type: string;
  title: string;
  body?: string;
  /** Relative app URL to open, e.g. "/projects/123". */
  link?: string;
}

export interface NotificationChannel {
  readonly name: string;
  send(notification: Notification): Promise<void>;
}

export interface ChannelResult {
  channel: string;
  ok: boolean;
  error?: unknown;
}

export interface Notifier {
  /** Sends via `channels` (names) or the configured defaults. Never throws. */
  notify(notification: Notification, channels?: string[]): Promise<ChannelResult[]>;
}

export interface NotifierOptions {
  channels: NotificationChannel[];
  /** Channel names used when notify() gets no explicit list. Default: all channels. */
  defaults?: string[];
  onError?: (error: unknown, channel: string, notification: Notification) => void;
}

export function createNotifier(options: NotifierOptions): Notifier {
  const byName = new Map(options.channels.map((c) => [c.name, c]));
  const defaults = options.defaults ?? options.channels.map((c) => c.name);
  const onError =
    options.onError ??
    ((error, channel, n) => console.error(`[notification] ${channel} failed for ${n.type}`, error));

  return {
    async notify(notification, channels = defaults) {
      const targets = channels.map((name) => {
        const channel = byName.get(name);
        if (!channel) throw new Error(`Unknown notification channel: ${name}`);
        return channel;
      });
      const settled = await Promise.allSettled(targets.map((c) => c.send(notification)));
      return settled.map((result, i) => {
        const channel = targets[i]!.name;
        if (result.status === 'fulfilled') return { channel, ok: true };
        onError(result.reason, channel, notification);
        return { channel, ok: false, error: result.reason };
      });
    },
  };
}

// ---------- Built-in channels ----------

/** Persists notifications for an in-app inbox. `store` is usually a Prisma insert. */
export function inAppChannel(store: (n: Notification) => Promise<void>): NotificationChannel {
  return { name: 'in-app', send: store };
}

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
}

/**
 * Provider-agnostic email channel. Plug in Resend, Postmark, SES, SMTP… via `send`.
 * `resolveEmail` maps a userId to an address (return null to skip the user).
 */
export function emailChannel(config: {
  resolveEmail: (userId: string) => Promise<string | null>;
  send: (message: EmailMessage) => Promise<void>;
  appUrl?: string;
}): NotificationChannel {
  return {
    name: 'email',
    async send(n) {
      const to = await config.resolveEmail(n.userId);
      if (!to) return;
      const link =
        n.link && config.appUrl ? `\n\n${config.appUrl.replace(/\/$/, '')}${n.link}` : '';
      await config.send({ to, subject: n.title, text: `${n.body ?? n.title}${link}` });
    },
  };
}

/** Logs to the console. Use in development in place of email/SMS. */
export const consoleChannel: NotificationChannel = {
  name: 'console',
  async send(n) {
    console.info(`[notification] → ${n.userId}: ${n.title}`);
  },
};
