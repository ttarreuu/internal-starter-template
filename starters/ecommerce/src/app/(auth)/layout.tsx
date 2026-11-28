import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { store } from '@/lib/store';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center text-lg font-semibold">{store.name}</CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </main>
  );
}
