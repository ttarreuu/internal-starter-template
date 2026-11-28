// Reached from the recovery email via /auth/confirm, which signs the user in first.
import { ResetPasswordForm } from '@/features/auth/components/auth-forms';

export const metadata = { title: 'Reset password' };

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
