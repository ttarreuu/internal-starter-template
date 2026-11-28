import { createAuditLogger, memoryAuditStore } from '@webscale/modules/audit-log';
import { createNotifier, inAppChannel, type Notification } from '@webscale/modules/notification';
import { beforeEach, describe, expect, it } from 'vitest';
import type { CurrentUser } from '@/lib/auth';
import { createUserService, type ManagedUser, type UserRepository } from './service';

const actorAdmin: CurrentUser = { id: 'a1', email: 'a1@x.co', name: 'Admin', role: 'ADMIN' };
const actorManager: CurrentUser = { id: 'm1', email: 'm1@x.co', name: null, role: 'MANAGER' };

function seed(): ManagedUser[] {
  const base = { name: null, isActive: true, createdAt: new Date() };
  return [
    { ...base, id: 'a1', email: 'a1@x.co', role: 'ADMIN' },
    { ...base, id: 'a2', email: 'a2@x.co', role: 'ADMIN' },
    { ...base, id: 'u1', email: 'u1@x.co', role: 'MEMBER' },
  ];
}

function memoryRepo(users: ManagedUser[]): UserRepository {
  return {
    async list() {
      return { items: users, total: users.length };
    },
    async findById(id) {
      return users.find((u) => u.id === id) ?? null;
    },
    async update(id, data) {
      const user = users.find((u) => u.id === id)!;
      Object.assign(
        user,
        Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined)),
      );
      return user;
    },
    async countActiveAdmins() {
      return users.filter((u) => u.role === 'ADMIN' && u.isActive).length;
    },
  };
}

let users: ManagedUser[];
let sent: Notification[];
let service: ReturnType<typeof createUserService>;

beforeEach(() => {
  users = seed();
  sent = [];
  service = createUserService({
    repo: memoryRepo(users),
    audit: createAuditLogger(memoryAuditStore()),
    notifier: createNotifier({ channels: [inAppChannel(async (n) => void sent.push(n))] }),
  });
});

describe('user service', () => {
  it('requires user:manage', async () => {
    await expect(service.changeRole(actorManager, 'u1', 'MANAGER')).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
  });

  it('changes roles and notifies the user', async () => {
    await service.changeRole(actorAdmin, 'u1', 'MANAGER');
    expect(users.find((u) => u.id === 'u1')?.role).toBe('MANAGER');
    expect(sent).toMatchObject([{ userId: 'u1', type: 'user.role_changed' }]);
  });

  it('prevents changing your own account', async () => {
    await expect(service.changeRole(actorAdmin, 'a1', 'MEMBER')).rejects.toMatchObject({
      code: 'BAD_REQUEST',
    });
    await expect(service.setActive(actorAdmin, 'a1', false)).rejects.toMatchObject({
      code: 'BAD_REQUEST',
    });
  });

  it('keeps at least one active admin', async () => {
    // Two admins: deactivating one is fine, a1 remains.
    await service.setActive(actorAdmin, 'a2', false);
    // a1 is now the only active admin; demoting or deactivating it must fail.
    const otherAdmin: CurrentUser = { id: 'a2', email: 'a2@x.co', name: null, role: 'ADMIN' };
    await expect(service.changeRole(otherAdmin, 'a1', 'MEMBER')).rejects.toMatchObject({
      code: 'CONFLICT',
    });
    await expect(service.setActive(otherAdmin, 'a1', false)).rejects.toMatchObject({
      code: 'CONFLICT',
    });
  });

  it('deactivates and reactivates users', async () => {
    await service.setActive(actorAdmin, 'u1', false);
    expect(users.find((u) => u.id === 'u1')?.isActive).toBe(false);
    await service.setActive(actorAdmin, 'u1', true);
    expect(users.find((u) => u.id === 'u1')?.isActive).toBe(true);
  });
});
