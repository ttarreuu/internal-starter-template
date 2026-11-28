/**
 * Validation helpers on top of Zod. Validate every external input
 * (request bodies, form data, query params, webhooks, env) with these.
 */
import { z } from 'zod';
import { AppError, err, ok, type FieldErrors, type Result } from '../errors';

/** Flattens a ZodError into `{ field: [messages] }`. Nested paths use dot notation. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.join('.') : '_form';
    (out[key] ??= []).push(issue.message);
  }
  return out;
}

/** Parses input or throws AppError(VALIDATION_ERROR). Use in API handlers and server actions. */
export function parseInput<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
  const result = schema.safeParse(input);
  if (!result.success) throw AppError.validation(toFieldErrors(result.error));
  return result.data;
}

/** Non-throwing variant. Use when you want to render field errors (e.g. form actions). */
export function safeParseInput<S extends z.ZodType>(
  schema: S,
  input: unknown,
): Result<z.output<S>, FieldErrors> {
  const result = schema.safeParse(input);
  return result.success ? ok(result.data) : err(toFieldErrors(result.error));
}

/**
 * Converts FormData into a plain object. Repeated keys become arrays.
 * File entries are kept as File objects. Empty strings become undefined
 * so optional schema fields behave as expected.
 */
export function formDataToObject(formData: FormData): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, raw] of formData.entries()) {
    const value = raw === '' ? undefined : raw;
    if (key in out) {
      const existing = out[key];
      out[key] = Array.isArray(existing) ? [...existing, value] : [existing, value];
    } else {
      out[key] = value;
    }
  }
  return out;
}

/** Reads and validates a JSON request body. Malformed JSON → BAD_REQUEST. */
export async function parseJsonBody<S extends z.ZodType>(
  request: Request,
  schema: S,
): Promise<z.output<S>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw AppError.badRequest('Request body must be valid JSON');
  }
  return parseInput(schema, body);
}

/** Normalizes Indonesian phone numbers (08xx, 628xx, +628xx) to E.164 (+628xx). */
export function normalizeIndonesianPhone(input: string): string {
  const digits = input.replace(/[^\d+]/g, '');
  if (digits.startsWith('+62')) return digits;
  if (digits.startsWith('62')) return `+${digits}`;
  if (digits.startsWith('0')) return `+62${digits.slice(1)}`;
  return digits;
}

/** Reusable schemas. Compose them; don't copy regexes around the codebase. */
export const schemas = {
  nonEmpty: z.string().trim().min(1, 'Required'),
  email: z.string().trim().toLowerCase().pipe(z.email('Invalid email address')),
  /** Indonesian mobile number, normalized to +62 format. */
  phoneId: z
    .string()
    .trim()
    .transform(normalizeIndonesianPhone)
    .pipe(z.string().regex(/^\+628\d{7,11}$/, 'Invalid Indonesian phone number')),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes'),
  /** Money in minor units (IDR has none, so 15000 = Rp15.000). */
  moneyMinor: z.coerce.number().int().nonnegative(),
  pagination: z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
  }),
} as const;
