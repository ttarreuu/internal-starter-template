/**
 * Typed environment variables. Define one schema per app (e.g. src/env.ts)
 * and import the result instead of reading process.env directly.
 */
import type { z } from 'zod';

export class EnvError extends Error {
  constructor(readonly invalidKeys: string[]) {
    super(
      `Invalid or missing environment variables: ${invalidKeys.join(', ')}. ` +
        'Compare your .env with .env.example.',
    );
    this.name = 'EnvError';
  }
}

/**
 * Validates `source` against `schema` and returns the typed result.
 * Error messages list variable names only, never values, so secrets are not logged.
 */
export function createEnv<S extends z.ZodType>(
  schema: S,
  source: Record<string, string | undefined> = process.env,
): z.output<S> {
  const result = schema.safeParse(source);
  if (!result.success) {
    const keys = [...new Set(result.error.issues.map((i) => String(i.path[0] ?? '(root)')))];
    throw new EnvError(keys);
  }
  return result.data;
}
