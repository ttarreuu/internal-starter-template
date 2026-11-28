import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { APP_NAME } from '@/lib/app';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center text-lg font-semibold">{APP_NAME}</CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </main>
  );
}
