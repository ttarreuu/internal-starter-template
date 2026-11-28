import { LoginForm } from '@/features/auth/components/auth-forms';

export const metadata = { title: 'Masuk' };

const ERRORS: Record<string, string> = {
  inactive: 'Akun Anda dinonaktifkan. Hubungi admin.',
  link: 'Link tidak valid atau sudah kedaluwarsa.',
};

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const { next, error } = await searchParams;
  const message = typeof error === 'string' ? ERRORS[error] : undefined;
  return (
    <>
      {message && (
        <p role="alert" className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {message}
        </p>
      )}
      <LoginForm next={typeof next === 'string' ? next : undefined} />
    </>
  );
}
