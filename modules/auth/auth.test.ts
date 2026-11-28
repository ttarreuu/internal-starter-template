import { AuthApiError } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import { resetPasswordSchema, safeRedirectPath, signUpSchema } from '.';
import { toAuthAppError } from './supabase';

describe('safeRedirectPath', () => {
  it.each([
    ['/dashboard', '/dashboard'],
    ['/projects?page=2', '/projects?page=2'],
    [null, '/'],
    ['https://evil.example', '/'],
    ['//evil.example', '/'],
    ['/\\evil.example', '/'],
    ['javascript:alert(1)', '/'],
  ])('%s → %s', (input, expected) => {
    expect(safeRedirectPath(input)).toBe(expected);
  });
});

describe('schemas', () => {
  it('requires 8+ character passwords', () => {
    expect(signUpSchema.safeParse({ name: 'A', email: 'a@b.co', password: 'short' }).success).toBe(
      false,
    );
  });
  it('requires matching passwords on reset', () => {
    const r = resetPasswordSchema.safeParse({ password: 'abcdefgh', confirmPassword: 'abcdefgx' });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.path).toEqual(['confirmPassword']);
  });
});

describe('toAuthAppError', () => {
  const apiError = (code: string, status = 400) => new AuthApiError('raw message', status, code);

  it('maps known codes to safe messages', () => {
    expect(toAuthAppError(apiError('invalid_credentials'))).toMatchObject({ code: 'UNAUTHORIZED' });
    expect(toAuthAppError(apiError('user_already_exists'))).toMatchObject({ code: 'CONFLICT' });
    expect(toAuthAppError(apiError('weak_password'))).toMatchObject({
      code: 'VALIDATION_ERROR',
      details: { password: expect.any(Array) },
    });
    expect(toAuthAppError(apiError('over_email_send_rate_limit', 429))).toMatchObject({
      code: 'RATE_LIMITED',
    });
  });

  it('treats unknown errors as an external failure without leaking the raw message', () => {
    const e = toAuthAppError(apiError('something_new', 500));
    expect(e.code).toBe('EXTERNAL_SERVICE_ERROR');
    expect(e.message).not.toContain('raw message');
  });
});
