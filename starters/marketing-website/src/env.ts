/**
 * Server environment, validated on first use (and at server start via instrumentation.ts).
 * Add new vars here AND in .env.example.
 */
import { createEnv } from '@webscale/core/env';
import { z } from 'zod';

/** `KEY=` in .env means "not set". */
const optionalUrl = z.preprocess((v) => (v === '' ? undefined : v), z.url().optional());

const schema = z.object({
  /** Public origin. Read directly in src/config/site.ts (inlined at build); validated here. */
  NEXT_PUBLIC_APP_URL: optionalUrl,
  /** Contact form submissions are POSTed here. Required in production. */
  CONTACT_WEBHOOK_URL: optionalUrl,
});

let cached: z.output<typeof schema> | undefined;

export function env(): z.output<typeof schema> {
  return (cached ??= createEnv(schema));
}
