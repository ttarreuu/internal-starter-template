/** Supabase Auth wired to Next.js cookies. Server-only. */
import { createSupabaseAuth } from '@webscale/modules/auth/supabase';
import { cookies } from 'next/headers';
import { env } from '@/env';

export async function getAuthProvider() {
  const cookieStore = await cookies();
  return createSupabaseAuth({
    url: env().NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: env().NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // Safe to ignore: src/proxy.ts refreshes the session on every request.
        }
      },
    },
  });
}
