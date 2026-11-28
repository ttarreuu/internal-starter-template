/**
 * Reporting pattern: aggregate queries live here, pages only render the result.
 * Keep each report a function that returns plain data (easy to reuse for CSV/JSON).
 */
import { ProjectStatus } from '@/generated/prisma/enums';
import type { CurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { rbac } from '@/lib/rbac';

export async function getProjectStats(actor: CurrentUser) {
  rbac.assert(actor.role, 'dashboard:view');
  const today = new Date(new Date().toDateString());

  const [byStatus, overdue, mine, totalBudget] = await db.$transaction([
    db.project.groupBy({ by: ['status'], _count: { _all: true }, orderBy: { status: 'asc' } }),
    db.project.count({ where: { dueDate: { lt: today }, status: { not: 'COMPLETED' } } }),
    db.project.count({ where: { ownerId: actor.id } }),
    db.project.aggregate({ _sum: { budget: true }, where: { status: { not: 'COMPLETED' } } }),
  ]);

  const counts = Object.fromEntries(Object.values(ProjectStatus).map((s) => [s, 0])) as Record<
    ProjectStatus,
    number
  >;
  for (const row of byStatus) {
    const count = row._count;
    counts[row.status] = typeof count === 'object' && count ? (count._all ?? 0) : 0;
  }

  return {
    total: Object.values(counts).reduce((a, b) => a + b, 0),
    byStatus: counts,
    overdue,
    mine,
    openBudget: totalBudget._sum.budget ?? 0,
  };
}

export async function getRecentActivity(actor: CurrentUser, limit = 8) {
  if (!rbac.can(actor.role, 'audit:read')) return [];
  return db.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: { actor: { select: { name: true, email: true } } },
  });
}
