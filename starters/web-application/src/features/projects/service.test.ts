import { memoryAuditStore, createAuditLogger } from '@webscale/modules/audit-log';
import { beforeEach, describe, expect, it } from 'vitest';
import type { CurrentUser } from '@/lib/auth';
import type { ProjectRepository, ProjectWithOwner } from './repository';
import { createProjectService } from './service';

const admin: CurrentUser = { id: 'admin', email: 'a@x.co', name: 'Admin', role: 'ADMIN' };
const manager: CurrentUser = { id: 'mgr', email: 'm@x.co', name: 'Manager', role: 'MANAGER' };
const alice: CurrentUser = { id: 'alice', email: 'al@x.co', name: 'Alice', role: 'MEMBER' };
const bob: CurrentUser = { id: 'bob', email: 'b@x.co', name: 'Bob', role: 'MEMBER' };

function memoryRepo(): ProjectRepository {
  const rows = new Map<string, ProjectWithOwner>();
  let seq = 0;
  return {
    async findMany({ q, status, page, pageSize }) {
      const all = [...rows.values()].filter(
        (p) => (!status || p.status === status) && (!q || p.name.includes(q)),
      );
      return { items: all.slice((page - 1) * pageSize, page * pageSize), total: all.length };
    },
    async findById(id) {
      return rows.get(id) ?? null;
    },
    async create(data) {
      const now = new Date();
      const project: ProjectWithOwner = {
        id: `p${++seq}`,
        name: data.name,
        description: data.description ?? null,
        status: data.status,
        budget: data.budget ?? null,
        dueDate: data.dueDate ?? null,
        ownerId: data.ownerId,
        createdAt: now,
        updatedAt: now,
        owner: { name: null, email: `${data.ownerId}@x.co` },
      };
      rows.set(project.id, project);
      return project;
    },
    async update(id, data) {
      const existing = rows.get(id)!;
      const updated = {
        ...existing,
        ...Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined)),
      };
      rows.set(id, updated);
      return updated;
    },
    async delete(id) {
      rows.delete(id);
    },
  };
}

let store: ReturnType<typeof memoryAuditStore>;
let service: ReturnType<typeof createProjectService>;

beforeEach(() => {
  store = memoryAuditStore();
  service = createProjectService({ repo: memoryRepo(), audit: createAuditLogger(store) });
});

const input = { name: 'Website Toko', status: 'PLANNED' as const };

describe('project service', () => {
  it('creates a project owned by the actor and audits it', async () => {
    const project = await service.create(alice, input);
    expect(project.ownerId).toBe('alice');
    expect(store.entries).toMatchObject([
      { actorId: 'alice', action: 'project.created', entityId: project.id },
    ]);
  });

  it('lists with pagination and filters', async () => {
    await service.create(alice, input);
    await service.create(alice, { ...input, name: 'Aplikasi Kasir', status: 'ACTIVE' });
    const page = await service.list(bob, { page: 1, pageSize: 1, status: 'ACTIVE' });
    expect(page.total).toBe(1);
    expect(page.items[0]?.name).toBe('Aplikasi Kasir');
  });

  it('throws NOT_FOUND for unknown ids', async () => {
    await expect(service.get(alice, 'missing')).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  describe('ownership rules', () => {
    it('lets members update their own projects', async () => {
      const p = await service.create(alice, input);
      await expect(service.update(alice, p.id, { status: 'ACTIVE' })).resolves.toMatchObject({
        status: 'ACTIVE',
      });
    });

    it("blocks members from updating or deleting someone else's project", async () => {
      const p = await service.create(alice, input);
      await expect(service.update(bob, p.id, { name: 'Hacked' })).rejects.toMatchObject({
        code: 'FORBIDDEN',
      });
      await expect(service.remove(bob, p.id)).rejects.toMatchObject({ code: 'FORBIDDEN' });
    });

    it('lets managers and admins modify any project', async () => {
      const p = await service.create(alice, input);
      await service.update(manager, p.id, { name: 'Renamed' });
      await service.remove(admin, p.id);
      await expect(service.get(admin, p.id)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    });

    it('reports modify rights for the UI', async () => {
      const p = await service.create(alice, input);
      expect(service.canModify(alice, p, 'delete')).toBe(true);
      expect(service.canModify(bob, p, 'delete')).toBe(false);
      expect(service.canModify(manager, p, 'update')).toBe(true);
    });
  });

  it('audits only changed fields and skips no-op updates', async () => {
    const p = await service.create(alice, input);
    await service.update(alice, p.id, { name: 'Website Toko', status: 'ACTIVE' });
    await service.update(alice, p.id, { status: 'ACTIVE' }); // no change
    const updates = store.entries.filter((e) => e.action === 'project.updated');
    expect(updates).toHaveLength(1);
    expect(updates[0]?.metadata).toEqual({
      changes: { status: { from: 'PLANNED', to: 'ACTIVE' } },
    });
  });
});
