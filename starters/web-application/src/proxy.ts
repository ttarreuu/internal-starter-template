/**
 * Runs before every matched request:
 * 1. Refreshes the Supabase session cookie (Server Components can't write cookies).
 * 2. Optimistic redirects: anonymous → /login, signed-in on auth pages → /dashboard.
 * Real authorization happens in requireUser() and the services. Never rely on this alone.
 */
import { createSupabaseServerClient } from '@webscale/modules/auth/supabase';
import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/login', '/signup', '/forgot-password', '/auth/'];
const AUTH_PAGES = ['/login', '/signup', '/forgot-password'];

const isPublic = (path: string) => PUBLIC_PATHS.some((p) => path === p || path.startsWith(p));

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createSupabaseServerClient({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // Must run before any redirect so refreshed cookies are written.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);
  const path = request.nextUrl.pathname;

  if (path.startsWith('/api/')) return response; // API routes answer 401 themselves

  if (!signedIn && !isPublic(path)) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = path === '/' ? '' : `?next=${encodeURIComponent(path + request.nextUrl.search)}`;
    return redirectWithCookies(url, response);
  }
  if (signedIn && AUTH_PAGES.includes(path)) {
    return redirectWithCookies(new URL('/dashboard', request.url), response);
  }
  return response;
}

function redirectWithCookies(url: URL, from: NextResponse) {
  const redirect = NextResponse.redirect(url);
  for (const cookie of from.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
