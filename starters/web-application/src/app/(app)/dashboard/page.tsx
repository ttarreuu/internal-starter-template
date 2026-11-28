import { formatDate, formatMoney } from '@webscale/core/utils';
import { Forbidden } from '@/components/forbidden';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PROJECT_STATUS_LABELS } from '@/features/projects/schema';
import { getProjectStats, getRecentActivity } from '@/features/reports/service';
import { APP_CURRENCY, APP_LOCALE } from '@/lib/app';
import { can, requireUser } from '@/lib/auth';

export const metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const user = await requireUser();
  if (!can(user, 'dashboard:view')) return <Forbidden />;

  const [stats, activity] = await Promise.all([getProjectStats(user), getRecentActivity(user)]);
  const cards = [
    { label: 'Total project', value: stats.total },
    { label: 'Project aktif', value: stats.byStatus.ACTIVE },
    { label: 'Lewat tenggat', value: stats.overdue },
    { label: 'Anggaran berjalan', value: formatMoney(stats.openBudget, APP_CURRENCY, APP_LOCALE) },
  ];

  return (
    <>
      <PageHeader title={`Halo, ${user.name ?? user.email}`} description="Ringkasan hari ini." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardHeader>
              <CardDescription>{card.label}</CardDescription>
              <CardTitle className="text-2xl tabular-nums">{card.value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Project per status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(stats.byStatus).map(([status, count]) => (
              <div key={status} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{PROJECT_STATUS_LABELS[status as keyof typeof PROJECT_STATUS_LABELS]}</span>
                  <span className="tabular-nums text-muted-foreground">{count}</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-primary"
                    style={{ width: `${stats.total ? (count / stats.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {can(user, 'audit:read') && (
          <Card>
            <CardHeader>
              <CardTitle>Aktivitas terbaru</CardTitle>
            </CardHeader>
            <CardContent>
              {activity.length === 0 ? (
                <p className="text-sm text-muted-foreground">Belum ada aktivitas.</p>
              ) : (
                <ul className="space-y-3 text-sm">
                  {activity.map((entry) => (
                    <li key={entry.id} className="flex justify-between gap-4">
                      <span>
                        <span className="font-medium">
                          {entry.actor?.name ?? entry.actor?.email ?? 'Sistem'}
                        </span>{' '}
                        <span className="text-muted-foreground">{entry.action}</span>
                      </span>
                      <time className="shrink-0 text-muted-foreground">
                        {formatDate(entry.createdAt, APP_LOCALE, {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </time>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
