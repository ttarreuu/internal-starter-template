/**
 * Authentication contract shared by the web-application and ecommerce starters.
 * Feature code depends on AuthProvider; the Supabase implementation is in ./supabase.ts.
 */
import { schemas } from '@webscale/core/validation';
import { z } from 'zod';

export interface AuthIdentity {
  /** Stable user id from the identity provider (Supabase: auth.users.id, a UUID). */
  id: string;
  email: string;
}

export type EmailOtpType =
  'signup' | 'invite' | 'magiclink' | 'recovery' | 'email_change' | 'email';

export interface AuthProvider {
  /** Current user from the request's session, or null. Verifies the token server-side. */
  getIdentity(): Promise<AuthIdentity | null>;
  signInWithPassword(email: string, password: string): Promise<AuthIdentity>;
  /** `needsConfirmation` is true when the provider requires email confirmation first. */
  signUp(input: {
    email: string;
    password: string;
    name?: string;
    emailRedirectTo?: string;
  }): Promise<{ needsConfirmation: boolean }>;
  signOut(): Promise<void>;
  sendPasswordReset(email: string, redirectTo: string): Promise<void>;
  /** Requires an active (recovery) session. */
  updatePassword(password: string): Promise<void>;
  /** Completes email links (signup confirmation, recovery, magic link). */
  verifyEmailOtp(tokenHash: string, type: EmailOtpType): Promise<void>;
}

// ---------- Shared validation ----------

export const passwordSchema = z
  .string()
  .min(8, 'Minimal 8 karakter')
  .max(72, 'Maksimal 72 karakter');

export const signInSchema = z.object({
  email: schemas.email,
  password: z.string().min(1, 'Required'),
});

export const signUpSchema = z.object({
  name: schemas.nonEmpty.max(100),
  email: schemas.email,
  password: passwordSchema,
});

export const forgotPasswordSchema = z.object({ email: schemas.email });

export const resetPasswordSchema = z
  .object({ password: passwordSchema, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Password tidak sama',
    path: ['confirmPassword'],
  });

/**
 * Validates a post-login redirect target. Only same-site relative paths are allowed,
 * which prevents open-redirect attacks via ?next=https://evil.example.
 */
export function safeRedirectPath(next: string | null | undefined, fallback = '/'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return fallback;
  }
  return next;
}
