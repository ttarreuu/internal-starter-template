import { randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

/** No 0/O/1/I/L to avoid misreading when customers type it in a transfer note. */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** INV-20261128-K7Q2MX (Asia/Jakarta date). */
export function generateOrderNumber(now = new Date()): string {
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' })
    .format(now)
    .replaceAll('-', '');
  const suffix = Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
  return `INV-${date}-${suffix}`;
}

/** 192-bit secret for guest order links. */
export function generateAccessToken(): string {
  return randomBytes(24).toString('base64url');
}

export function tokensMatch(expected: string, provided: string | undefined | null): boolean {
  if (!provided) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(provided);
  return a.length === b.length && timingSafeEqual(a, b);
}
