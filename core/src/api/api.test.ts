import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../errors';
import { apiError, apiSuccess, handleApi } from '.';

describe('api responses', () => {
  it('wraps data in a success envelope', async () => {
    const res = apiSuccess({ id: 1 }, { status: 201, meta: { total: 1 } });
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ ok: true, data: { id: 1 }, meta: { total: 1 } });
  });

  it('returns client errors with details', async () => {
    const res = apiError(AppError.validation({ email: ['Invalid email address'] }));
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({
      ok: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input',
        details: { email: ['Invalid email address'] },
      },
    });
  });

  it('hides internal error messages and reports them', async () => {
    const report = vi.fn();
    const res = apiError(new Error('password=secret leaked'), { report });
    const body = await res.json();
    expect(res.status).toBe(500);
    expect(body.error.message).toBe('Something went wrong');
    expect(JSON.stringify(body)).not.toContain('secret');
    expect(report).toHaveBeenCalledOnce();
  });

  it('handleApi converts return values and thrown errors', async () => {
    const okRes = await handleApi(async () => ({ hello: 'world' }));
    expect(await okRes.json()).toEqual({ ok: true, data: { hello: 'world' } });

    const failRes = await handleApi(async () => {
      throw AppError.notFound('Order');
    });
    expect(failRes.status).toBe(404);
  });

  it('handleApi passes through a Response unchanged', async () => {
    const custom = new Response(null, { status: 204 });
    expect(await handleApi(async () => custom)).toBe(custom);
  });
});
