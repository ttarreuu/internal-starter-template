/**
 * Server environment, validated on first use (and at server start via instrumentation.ts).
 * Lazy so `next build` doesn't need production secrets. Add new vars here AND in .env.example.
 */
import { createEnv } from '@webscale/core/env';
import { z } from 'zod';

const schema = z.object({
  /** Pooled connection used by the app (Supabase: transaction pooler, port 6543). */
  DATABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  /** Public origin: canonical URLs, sitemap, auth email links, payment return URLs. */
  NEXT_PUBLIC_APP_URL: z.url(),
  /** This email becomes ADMIN on first sign-in. */
  INITIAL_ADMIN_EMAIL: z.email().optional(),
  // Payment gateway credentials go here when you add a provider, e.g.:
  // MIDTRANS_SERVER_KEY: z.string().min(1),
});

let cached: z.output<typeof schema> | undefined;

export function env(): z.output<typeof schema> {
  return (cached ??= createEnv(schema));
}
