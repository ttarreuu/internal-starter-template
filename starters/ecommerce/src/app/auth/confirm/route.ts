/**
 * Target of Supabase email links (signup confirmation, password recovery, magic link).
 * Supabase email templates must link to:
 *   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=<type>&next=<path>
 */
import { safeRedirectPath, type EmailOtpType } from '@webscale/modules/auth';
import { NextResponse, type NextRequest } from 'next/server';
import { getAuthProvider } from '@/lib/supabase';

const OTP_TYPES: EmailOtpType[] = [
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
];

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const next = safeRedirectPath(searchParams.get('next'), '/account/orders');

  if (tokenHash && type && OTP_TYPES.includes(type)) {
    try {
      await (await getAuthProvider()).verifyEmailOtp(tokenHash, type);
      return NextResponse.redirect(new URL(next, request.url));
    } catch {
      // fall through to the error redirect
    }
  }
  return NextResponse.redirect(new URL('/login?error=link', request.url));
}
