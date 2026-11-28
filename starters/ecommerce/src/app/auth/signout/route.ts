/**
 * POST: sign-out button (form). GET: used by requireUser() to sign out deactivated users.
 */
import { NextResponse, type NextRequest } from 'next/server';
import { getAuthProvider } from '@/lib/supabase';

async function signOut(request: NextRequest) {
  try {
    await (await getAuthProvider()).signOut();
  } catch {
    // Session already gone: continue to the login page.
  }
  const reason = request.nextUrl.searchParams.get('reason');
  const url = new URL(reason === 'inactive' ? '/login?error=inactive' : '/login', request.url);
  return NextResponse.redirect(url, { status: 303 });
}

export const GET = signOut;
export const POST = signOut;
