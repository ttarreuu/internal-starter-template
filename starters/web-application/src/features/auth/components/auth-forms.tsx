'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { FormField, FormMessage, SubmitButton } from '@/components/form';
import { Input } from '@/components/ui/input';
import {
  forgotPasswordAction,
  resetPasswordAction,
  signInAction,
  signUpAction,
} from '@/features/auth/actions';

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signInAction, null);
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="next" value={next ?? ''} />
      <FormField name="email" label="Email" state={state}>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </FormField>
      <FormField name="password" label="Password" state={state}>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </FormField>
      <FormMessage state={state} />
      <SubmitButton className="w-full">Masuk</SubmitButton>
      <div className="flex justify-between text-sm">
        <Link href="/forgot-password" className="text-muted-foreground hover:text-foreground">
          Lupa password?
        </Link>
        <Link href="/signup" className="text-primary hover:underline">
          Buat akun
        </Link>
      </div>
    </form>
  );
}

export function SignupForm() {
  const [state, action] = useActionState(signUpAction, null);
  if (state?.ok) return <FormMessage state={state} />;
  return (
    <form action={action} className="grid gap-4">
      <FormField name="name" label="Nama" state={state}>
        <Input id="name" name="name" autoComplete="name" required />
      </FormField>
      <FormField name="email" label="Email" state={state}>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </FormField>
      <FormField name="password" label="Password" description="Minimal 8 karakter." state={state}>
        <Input id="password" name="password" type="password" autoComplete="new-password" required />
      </FormField>
      <FormMessage state={state} />
      <SubmitButton className="w-full">Daftar</SubmitButton>
      <p className="text-center text-sm text-muted-foreground">
        Sudah punya akun?{' '}
        <Link href="/login" className="text-primary hover:underline">
          Masuk
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPasswordAction, null);
  if (state?.ok) return <FormMessage state={state} />;
  return (
    <form action={action} className="grid gap-4">
      <FormField name="email" label="Email" state={state}>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </FormField>
      <FormMessage state={state} />
      <SubmitButton className="w-full">Kirim link reset</SubmitButton>
      <Link
        href="/login"
        className="text-center text-sm text-muted-foreground hover:text-foreground"
      >
        Kembali ke login
      </Link>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState(resetPasswordAction, null);
  return (
    <form action={action} className="grid gap-4">
      <FormField name="password" label="Password baru" state={state}>
        <Input id="password" name="password" type="password" autoComplete="new-password" required />
      </FormField>
      <FormField name="confirmPassword" label="Ulangi password" state={state}>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
        />
      </FormField>
      <FormMessage state={state} />
      <SubmitButton className="w-full">Simpan password</SubmitButton>
    </form>
  );
}
