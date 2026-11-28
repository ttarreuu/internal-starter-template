/**
 * Application error model. Services throw AppError; the API layer
 * (see ../api) converts it into a consistent JSON response.
 */

export const ERROR_STATUS = {
  BAD_REQUEST: 400,
  VALIDATION_ERROR: 422,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RATE_LIMITED: 429,
  EXTERNAL_SERVICE_ERROR: 502,
  INTERNAL_ERROR: 500,
} as const;

export type ErrorCode = keyof typeof ERROR_STATUS;

/** Field-level validation messages, e.g. `{ email: ['Invalid email'] }`. */
export type FieldErrors = Record<string, string[]>;

export interface AppErrorOptions {
  details?: FieldErrors;
  cause?: unknown;
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: FieldErrors;

  constructor(code: ErrorCode, message: string, options: AppErrorOptions = {}) {
    super(message, { cause: options.cause });
    this.name = 'AppError';
    this.code = code;
    this.status = ERROR_STATUS[code];
    this.details = options.details;
  }

  /** True for errors caused by the client (4xx). Safe to show to the user. */
  get isClientError(): boolean {
    return this.status < 500;
  }

  static badRequest(message = 'Bad request', options?: AppErrorOptions) {
    return new AppError('BAD_REQUEST', message, options);
  }
  static validation(details: FieldErrors, message = 'Invalid input') {
    return new AppError('VALIDATION_ERROR', message, { details });
  }
  static unauthorized(message = 'Authentication required') {
    return new AppError('UNAUTHORIZED', message);
  }
  static forbidden(message = 'You do not have permission to perform this action') {
    return new AppError('FORBIDDEN', message);
  }
  static notFound(resource = 'Resource') {
    return new AppError('NOT_FOUND', `${resource} not found`);
  }
  static conflict(message: string) {
    return new AppError('CONFLICT', message);
  }
  static external(service: string, cause?: unknown) {
    return new AppError('EXTERNAL_SERVICE_ERROR', `${service} is unavailable`, { cause });
  }
  static internal(cause?: unknown) {
    return new AppError('INTERNAL_ERROR', 'Something went wrong', { cause });
  }
}

export function isAppError(value: unknown): value is AppError {
  return value instanceof AppError;
}

/** Normalizes anything thrown into an AppError. Unknown errors become INTERNAL_ERROR. */
export function toAppError(value: unknown): AppError {
  return isAppError(value) ? value : AppError.internal(value);
}

/** Discriminated result for operations where failure is an expected outcome. */
export type Result<T, E = AppError> = { ok: true; value: T } | { ok: false; error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });
