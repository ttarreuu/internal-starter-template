/**
 * API response convention, built on the Web `Response` type so it works in
 * Next.js route handlers, Astro endpoints and any fetch-based runtime.
 *
 * Success: { ok: true, data, meta? }
 * Failure: { ok: false, error: { code, message, details? } }
 */
import { toAppError, type ErrorCode, type FieldErrors } from '../errors';

export interface ApiSuccess<T> {
  ok: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiFailure {
  ok: false;
  error: { code: ErrorCode; message: string; details?: FieldErrors };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export function apiSuccess<T>(
  data: T,
  init: { status?: number; meta?: Record<string, unknown>; headers?: HeadersInit } = {},
): Response {
  const body: ApiSuccess<T> = { ok: true, data, ...(init.meta ? { meta: init.meta } : {}) };
  return Response.json(body, { status: init.status ?? 200, headers: init.headers });
}

export interface ApiErrorOptions {
  /** Called for 5xx errors. Defaults to console.error. Plug in Sentry etc. here. */
  report?: (error: unknown) => void;
}

/** Converts any thrown value to a failure response. Internal details never leak to the client. */
export function apiError(error: unknown, options: ApiErrorOptions = {}): Response {
  const appError = toAppError(error);
  if (!appError.isClientError) {
    (options.report ?? defaultReport)(appError.cause ?? appError);
  }
  const body: ApiFailure = {
    ok: false,
    error: {
      code: appError.code,
      message: appError.message,
      ...(appError.details ? { details: appError.details } : {}),
    },
  };
  return Response.json(body, { status: appError.status });
}

/**
 * Wraps a handler: return value becomes `apiSuccess`, thrown errors become `apiError`.
 * Return a `Response` yourself to bypass the wrapping (e.g. redirects, 201 with headers).
 */
export async function handleApi<T>(
  handler: () => Promise<T | Response>,
  options: ApiErrorOptions = {},
): Promise<Response> {
  try {
    const result = await handler();
    return result instanceof Response ? result : apiSuccess(result);
  } catch (error) {
    return apiError(error, options);
  }
}

function defaultReport(error: unknown) {
  console.error('[api] unhandled error', error);
}
