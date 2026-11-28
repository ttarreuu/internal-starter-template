/**
 * Supabase Auth adapter for AuthProvider. The only file that imports the Supabase SDK.
 * Framework-agnostic: the host app supplies cookie access (Next.js: next/headers cookies()).
 */
import { AppError } from '@webscale/core/errors';
import { createServerClient, type CookieMethodsServer } from '@supabase/ssr';
import { isAuthError, type SupabaseClient } from '@supabase/supabase-js';
import type { AuthIdentity, AuthProvider } from '.';

export interface SupabaseAuthConfig {
  url: string;
  /** Publishable key (sb_publishable_…) or the legacy anon key. Never the secret/service key. */
  publishableKey: string;
  cookies: CookieMethodsServer;
}

export function createSupabaseServerClient(config: SupabaseAuthConfig): SupabaseClient {
  return createServerClient(config.url, config.publishableKey, { cookies: config.cookies });
}

/** Maps Supabase auth errors to AppError with user-safe messages. */
export function toAuthAppError(error: unknown): AppError {
  if (!isAuthError(error)) return AppError.external('Authentication service', error);
  switch (error.code) {
    case 'invalid_credentials':
      return AppError.unauthorized('Email atau password salah');
    case 'email_not_confirmed':
      return new AppError('UNAUTHORIZED', 'Email belum dikonfirmasi. Cek kotak masuk Anda.');
    case 'user_already_exists':
    case 'email_exists':
      return AppError.conflict('Email sudah terdaftar');
    case 'weak_password':
      return AppError.validation({ password: ['Password terlalu lemah'] });
    case 'same_password':
      return AppError.validation({ password: ['Gunakan password yang berbeda'] });
    case 'email_address_invalid':
      return AppError.validation({ email: ['Email tidak valid'] });
    case 'otp_expired':
      return AppError.badRequest('Link sudah kedaluwarsa. Silakan minta link baru.');
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return new AppError('RATE_LIMITED', 'Terlalu banyak percobaan. Coba lagi nanti.');
    default:
      return AppError.external('Authentication service', error);
  }
}

export function createSupabaseAuth(config: SupabaseAuthConfig): AuthProvider {
  const supabase = createSupabaseServerClient(config);

  return {
    async getIdentity(): Promise<AuthIdentity | null> {
      // getClaims verifies the JWT (locally with asymmetric keys, otherwise via the Auth server).
      const { data, error } = await supabase.auth.getClaims();
      if (error || !data) return null;
      const { sub, email } = data.claims;
      if (!sub || typeof email !== 'string') return null;
      return { id: sub, email };
    },

    async signInWithPassword(email, password) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw toAuthAppError(error);
      return { id: data.user.id, email: data.user.email ?? email };
    },

    async signUp({ email, password, name, emailRedirectTo }) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo, data: name ? { name } : undefined },
      });
      if (error) throw toAuthAppError(error);
      // Supabase returns a user with no identities when the email is already registered
      // (to prevent enumeration). Treat it like a normal pending confirmation.
      return { needsConfirmation: !data.session };
    },

    async signOut() {
      const { error } = await supabase.auth.signOut();
      if (error) throw toAuthAppError(error);
    },

    async sendPasswordReset(email, redirectTo) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) throw toAuthAppError(error);
    },

    async updatePassword(password) {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw toAuthAppError(error);
    },

    async verifyEmailOtp(tokenHash, type) {
      const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
      if (error) throw toAuthAppError(error);
    },
  };
}
