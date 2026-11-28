/** User management (admin). Pure service; wired in ./server.ts. */
import { AppError } from '@webscale/core/errors';
import { paginated, toSkipTake, type PaginationParams } from '@webscale/core/utils';
import type { AuditLogger } from '@webscale/modules/audit-log';
import type { Notifier } from '@webscale/modules/notification';
import type { PrismaClient } from '@/generated/prisma/client';
import type { Role } from '@/generated/prisma/enums';
import type { CurrentUser } from '@/lib/auth';
import { rbac, ROLE_LABELS } from '@/lib/rbac';

export interface ManagedUser {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  isActive: boolean;
  createdAt: Date;
}

export interface UserRepository {
  list(query: PaginationParams & { q?: string }): Promise<{ items: ManagedUser[]; total: number }>;
  findById(id: string): Promise<ManagedUser | null>;
  update(id: string, data: { role?: Role; isActive?: boolean }): Promise<ManagedUser>;
  countActiveAdmins(): Promise<number>;
}

export function createUserService(deps: {
  repo: UserRepository;
  audit: AuditLogger;
  notifier: Notifier;
}) {
  const { repo, audit, notifier } = deps;

  async function loadTarget(actor: CurrentUser, userId: string) {
    rbac.assert(actor.role, 'user:manage');
    if (userId === actor.id) throw AppError.badRequest('Anda tidak dapat mengubah akun sendiri');
    const target = await repo.findById(userId);
    if (!target) throw AppError.notFound('User');
    return target;
  }

  async function assertNotLastAdmin(target: ManagedUser) {
    if (target.role === 'ADMIN' && target.isActive && (await repo.countActiveAdmins()) <= 1) {
      throw AppError.conflict('Minimal harus ada satu admin aktif');
    }
  }

  return {
    async list(actor: CurrentUser, query: PaginationParams & { q?: string }) {
      rbac.assert(actor.role, 'user:manage');
      const { items, total } = await repo.list(query);
      return paginated(items, total, query);
    },

    async changeRole(actor: CurrentUser, userId: string, role: Role) {
      const target = await loadTarget(actor, userId);
      if (target.role === role) return target;
      if (role !== 'ADMIN') await assertNotLastAdmin(target);

      const updated = await repo.update(userId, { role });
      await audit.log({
        actorId: actor.id,
        action: 'user.role_changed',
        entity: 'user',
        entityId: userId,
        metadata: { from: target.role, to: role },
      });
      await notifier.notify({
        userId,
        type: 'user.role_changed',
        title: `Peran Anda sekarang ${ROLE_LABELS[role]}`,
        body: `Diubah oleh ${actor.name ?? actor.email}.`,
        link: '/dashboard',
      });
      return updated;
    },

    async setActive(actor: CurrentUser, userId: string, isActive: boolean) {
      const target = await loadTarget(actor, userId);
      if (target.isActive === isActive) return target;
      if (!isActive) await assertNotLastAdmin(target);

      const updated = await repo.update(userId, { isActive });
      await audit.log({
        actorId: actor.id,
        action: isActive ? 'user.activated' : 'user.deactivated',
        entity: 'user',
        entityId: userId,
      });
      return updated;
    },
  };
}

const select = {
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  createdAt: true,
} as const;

export function prismaUserRepository(db: PrismaClient): UserRepository {
  return {
    async list({ q, page, pageSize }) {
      const where = q
        ? {
            OR: [
              { email: { contains: q, mode: 'insensitive' as const } },
              { name: { contains: q, mode: 'insensitive' as const } },
            ],
          }
        : {};
      const [items, total] = await db.$transaction([
        db.user.findMany({
          where,
          select,
          orderBy: { createdAt: 'asc' },
          ...toSkipTake({ page, pageSize }),
        }),
        db.user.count({ where }),
      ]);
      return { items, total };
    },
    findById: (id) => db.user.findUnique({ where: { id }, select }),
    update: (id, data) => db.user.update({ where: { id }, data, select }),
    countActiveAdmins: () => db.user.count({ where: { role: 'ADMIN', isActive: true } }),
  };
}
