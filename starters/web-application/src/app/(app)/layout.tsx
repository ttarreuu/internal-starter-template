/** Shell for every signed-in page: auth gate, sidebar, header. */
import { Bell } from 'lucide-react';
import Link from 'next/link';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { UserMenu } from '@/components/layout/user-menu';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { countUnread } from '@/features/notifications/queries';
import { APP_NAME } from '@/lib/app';
import { can, requireUser } from '@/lib/auth';
import { navigation } from '@/lib/navigation';
import { ROLE_LABELS } from '@/lib/rbac';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = await countUnread(user);
  const allowedHrefs = navigation
    .flatMap((group) => group.items)
    .filter((item) => !item.permission || can(user, item.permission))
    .map((item) => item.href);

  return (
    <SidebarProvider>
      <AppSidebar appName={APP_NAME} allowedHrefs={allowedHrefs} />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="icon" asChild className="relative">
              <Link href="/notifications" aria-label={`Notifikasi (${unread} belum dibaca)`}>
                <Bell />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-medium text-white">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </Link>
            </Button>
            <UserMenu name={user.name} email={user.email} role={ROLE_LABELS[user.role]} />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
