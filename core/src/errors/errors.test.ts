import { describe, expect, it } from 'vitest';
import { AppError, isAppError, toAppError } from '.';

describe('AppError', () => {
  it('maps codes to HTTP status', () => {
    expect(AppError.notFound('Product').status).toBe(404);
    expect(AppError.notFound('Product').message).toBe('Product not found');
    expect(AppError.validation({ email: ['x'] }).status).toBe(422);
    expect(AppError.forbidden().status).toBe(403);
  });

  it('classifies client vs server errors', () => {
    expect(AppError.unauthorized().isClientError).toBe(true);
    expect(AppError.internal().isClientError).toBe(false);
  });

  it('wraps unknown errors as INTERNAL_ERROR and keeps the cause', () => {
    const original = new Error('db down');
    const wrapped = toAppError(original);
    expect(isAppError(wrapped)).toBe(true);
    expect(wrapped.code).toBe('INTERNAL_ERROR');
    expect(wrapped.message).toBe('Something went wrong');
    expect(wrapped.cause).toBe(original);
  });

  it('passes AppError through unchanged', () => {
    const e = AppError.conflict('Email already used');
    expect(toAppError(e)).toBe(e);
  });
});
