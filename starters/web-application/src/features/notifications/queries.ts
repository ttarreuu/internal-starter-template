/** In-app inbox reads. Users only ever see their own notifications. */
import { paginated, toSkipTake, type PaginationParams } from '@webscale/core/utils';
import type { CurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

export function countUnread(user: CurrentUser) {
  return db.notification.count({ where: { userId: user.id, readAt: null } });
}

export async function listNotifications(user: CurrentUser, params: PaginationParams) {
  const where = { userId: user.id };
  const [items, total] = await db.$transaction([
    db.notification.findMany({ where, orderBy: { createdAt: 'desc' }, ...toSkipTake(params) }),
    db.notification.count({ where }),
  ]);
  return paginated(items, total, params);
}
