/** Validation shared by the form (client), server actions and the JSON API. */
import { schemas } from '@webscale/core/validation';
import { z } from 'zod';
import { ProjectStatus } from '@/generated/prisma/enums';

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  PLANNED: 'Direncanakan',
  ACTIVE: 'Aktif',
  ON_HOLD: 'Ditunda',
  COMPLETED: 'Selesai',
};

export const projectInputSchema = z.object({
  name: schemas.nonEmpty.max(120),
  description: z.string().trim().max(2000).optional(),
  status: z.enum(ProjectStatus).default('PLANNED'),
  /** Whole rupiah. */
  budget: z.coerce.number().int().nonnegative().max(1_000_000_000_000).optional(),
  dueDate: z.coerce.date().optional(),
});

/** PATCH via API: every field optional. */
export const projectUpdateSchema = projectInputSchema.partial();

export const projectQuerySchema = schemas.pagination.extend({
  q: z.string().trim().max(100).optional(),
  status: z.enum(ProjectStatus).optional(),
});

export type ProjectInput = z.output<typeof projectInputSchema>;
export type ProjectUpdate = z.output<typeof projectUpdateSchema>;
export type ProjectQuery = z.output<typeof projectQuerySchema>;
