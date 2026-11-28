/**
 * Project business rules. Pure: dependencies are injected, so it's unit-tested without a database.
 * Every method takes the acting user and enforces permissions itself. Callers don't need to.
 */
import { AppError } from '@webscale/core/errors';
import { paginated } from '@webscale/core/utils';
import { diffChanges, type AuditLogger } from '@webscale/modules/audit-log';
import type { CurrentUser } from '@/lib/auth';
import { rbac } from '@/lib/rbac';
import type { ProjectRepository } from './repository';
import type { ProjectInput, ProjectQuery, ProjectUpdate } from './schema';

export function createProjectService(deps: { repo: ProjectRepository; audit: AuditLogger }) {
  const { repo, audit } = deps;

  async function get(actor: CurrentUser, id: string) {
    rbac.assert(actor.role, 'project:read');
    const project = await repo.findById(id);
    if (!project) throw AppError.notFound('Project');
    return project;
  }

  return {
    get,

    async list(actor: CurrentUser, query: ProjectQuery) {
      rbac.assert(actor.role, 'project:read');
      const { items, total } = await repo.findMany(query);
      return paginated(items, total, query);
    },

    async create(actor: CurrentUser, input: ProjectInput) {
      rbac.assert(actor.role, 'project:create');
      const project = await repo.create({ ...input, ownerId: actor.id });
      await audit.log({
        actorId: actor.id,
        action: 'project.created',
        entity: 'project',
        entityId: project.id,
        metadata: { name: project.name },
      });
      return project;
    },

    async update(actor: CurrentUser, id: string, input: ProjectUpdate) {
      const existing = await get(actor, id);
      rbac.assertOwnOrAny(actor, existing.ownerId, {
        own: 'project:update:own',
        any: 'project:update:any',
      });
      const changes = diffChanges(existing, input);
      if (Object.keys(changes).length === 0) return existing;

      const project = await repo.update(id, input);
      await audit.log({
        actorId: actor.id,
        action: 'project.updated',
        entity: 'project',
        entityId: id,
        metadata: { changes },
      });
      return project;
    },

    async remove(actor: CurrentUser, id: string) {
      const existing = await get(actor, id);
      rbac.assertOwnOrAny(actor, existing.ownerId, {
        own: 'project:delete:own',
        any: 'project:delete:any',
      });
      await repo.delete(id);
      await audit.log({
        actorId: actor.id,
        action: 'project.deleted',
        entity: 'project',
        entityId: id,
        metadata: { name: existing.name },
      });
    },

    /** Owner or anyone with the "any" permission. Used by the UI to show/hide edit buttons. */
    canModify(actor: CurrentUser, project: { ownerId: string }, kind: 'update' | 'delete') {
      return (
        rbac.can(actor.role, `project:${kind}:any`) ||
        (actor.id === project.ownerId && rbac.can(actor.role, `project:${kind}:own`))
      );
    },
  };
}

export type ProjectService = ReturnType<typeof createProjectService>;
