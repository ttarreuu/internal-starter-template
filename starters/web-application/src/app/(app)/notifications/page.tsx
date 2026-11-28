import { schemas } from '@webscale/core/validation';
import { formatDate } from '@webscale/core/utils';
import Link from 'next/link';
import { PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { markAllReadAction } from '@/features/notifications/actions';
import { listNotifications } from '@/features/notifications/queries';
import { APP_LOCALE } from '@/lib/app';
import { requireUser } from '@/lib/auth';

export const metadata = { title: 'Notifikasi' };

export default async function NotificationsPage({ searchParams }: PageProps<'/notifications'>) {
  const user = await requireUser();
  const params = await searchParams;
  const parsed = schemas.pagination.safeParse(params);
  const result = await listNotifications(
    user,
    parsed.success ? parsed.data : { page: 1, pageSize: 20 },
  );
  const hasUnread = result.items.some((n) => !n.readAt);

  return (
    <>
      <PageHeader
        title="Notifikasi"
        actions={
          hasUnread && (
            <form action={markAllReadAction}>
              <Button variant="outline" type="submit">
                Tandai semua dibaca
              </Button>
            </form>
          )
        }
      />
      {result.items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Belum ada notifikasi.</p>
      ) : (
        <div className="grid gap-2">
          {result.items.map((n) => (
            <Card key={n.id} className={n.readAt ? 'opacity-70' : 'border-primary/40'}>
              <CardContent className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium">
                    {!n.readAt && (
                      <span className="mr-2 inline-block size-2 rounded-full bg-primary" />
                    )}
                    {n.link ? (
                      <Link href={n.link} className="hover:underline">
                        {n.title}
                      </Link>
                    ) : (
                      n.title
                    )}
                  </p>
                  {n.body && <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>}
                </div>
                <time className="shrink-0 text-xs text-muted-foreground">
                  {formatDate(n.createdAt, APP_LOCALE, { dateStyle: 'short', timeStyle: 'short' })}
                </time>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      {result.totalPages > 1 && (
        <Pagination
          page={result.page}
          totalPages={result.totalPages}
          total={result.total}
          searchParams={params}
        />
      )}
    </>
  );
}
