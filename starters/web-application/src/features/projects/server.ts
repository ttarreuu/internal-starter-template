/** Wired service instance for server code (pages, actions, route handlers). */
import { audit } from '@/lib/audit';
import { db } from '@/lib/db';
import { prismaProjectRepository } from './repository';
import { createProjectService } from './service';

export const projectService = createProjectService({ repo: prismaProjectRepository(db), audit });
