/** Data access for projects. The service depends on the interface; Prisma is one implementation. */
import { toSkipTake } from '@webscale/core/utils';
import type { PrismaClient, Project } from '@/generated/prisma/client';
import type { ProjectStatus } from '@/generated/prisma/enums';
import type { ProjectInput, ProjectQuery, ProjectUpdate } from './schema';

export type ProjectWithOwner = Project & { owner: { name: string | null; email: string } };

export interface ProjectRepository {
  findMany(query: ProjectQuery): Promise<{ items: ProjectWithOwner[]; total: number }>;
  findById(id: string): Promise<ProjectWithOwner | null>;
  create(data: ProjectInput & { ownerId: string }): Promise<Project>;
  update(id: string, data: ProjectUpdate): Promise<Project>;
  delete(id: string): Promise<void>;
}

const includeOwner = { owner: { select: { name: true, email: true } } } as const;

export function prismaProjectRepository(db: PrismaClient): ProjectRepository {
  return {
    async findMany({ q, status, page, pageSize }) {
      const where = {
        ...(status ? { status: status as ProjectStatus } : {}),
        ...(q ? { name: { contains: q, mode: 'insensitive' as const } } : {}),
      };
      const [items, total] = await db.$transaction([
        db.project.findMany({
          where,
          include: includeOwner,
          orderBy: { createdAt: 'desc' },
          ...toSkipTake({ page, pageSize }),
        }),
        db.project.count({ where }),
      ]);
      return { items, total };
    },
    findById: (id) => db.project.findUnique({ where: { id }, include: includeOwner }),
    create: (data) => db.project.create({ data }),
    update: (id, data) => db.project.update({ where: { id }, data }),
    async delete(id) {
      await db.project.delete({ where: { id } });
    },
  };
}
