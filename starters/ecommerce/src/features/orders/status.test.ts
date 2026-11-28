import { describe, expect, it } from 'vitest';
import { generateAccessToken, generateOrderNumber, tokensMatch } from './identifiers';
import { canTransition, ORDER_TRANSITIONS } from './status';

describe('order transitions', () => {
  it('follows the happy path', () => {
    expect(canTransition('PENDING_PAYMENT', 'PAID')).toBe(true);
    expect(canTransition('PAID', 'PROCESSING')).toBe(true);
    expect(canTransition('PROCESSING', 'SHIPPED')).toBe(true);
    expect(canTransition('SHIPPED', 'COMPLETED')).toBe(true);
  });

  it('blocks skipping steps and leaving terminal states', () => {
    expect(canTransition('PENDING_PAYMENT', 'SHIPPED')).toBe(false);
    expect(canTransition('SHIPPED', 'CANCELLED')).toBe(false);
    expect(ORDER_TRANSITIONS.COMPLETED).toEqual([]);
    expect(ORDER_TRANSITIONS.CANCELLED).toEqual([]);
  });
});

describe('identifiers', () => {
  it('formats order numbers with the Jakarta date', () => {
    // 2026-11-28 20:00 UTC is already 2026-11-29 in Jakarta (UTC+7).
    expect(generateOrderNumber(new Date('2026-11-28T20:00:00Z'))).toMatch(
      /^INV-20261129-[A-HJKMNP-Z2-9]{6}$/,
    );
  });

  it('creates unique url-safe tokens and compares them safely', () => {
    const token = generateAccessToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{32}$/);
    expect(generateAccessToken()).not.toBe(token);
    expect(tokensMatch(token, token)).toBe(true);
    expect(tokensMatch(token, `${token}x`)).toBe(false);
    expect(tokensMatch(token, null)).toBe(false);
  });
});
