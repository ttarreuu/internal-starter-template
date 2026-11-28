import { createAuditLogger } from '@webscale/modules/audit-log';
import { db, type Prisma } from '@/lib/db';

export const audit = createAuditLogger({
  async insert(entry) {
    await db.auditLog.create({
      data: {
        actorId: entry.actorId,
        action: entry.action,
        entity: entry.entity,
        entityId: entry.entityId,
        metadata: entry.metadata as Prisma.InputJsonValue | undefined,
        ip: entry.ip,
        createdAt: entry.createdAt,
      },
    });
  },
});
