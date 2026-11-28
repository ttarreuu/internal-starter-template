# audit-log

**Purpose:** record who did what to which entity, with change diffs.

**Dependencies:** none.

**Public API**

| Export | Notes |
|---|---|
| `createAuditLogger(store, { strict?, onError?, now? })` | `log(entry)`; non-strict (default) never throws, so a failed audit write doesn't break the user action |
| `AuditStore` | `{ insert(entry & { createdAt }) }`, implement with your DB |
| `diffChanges(before, after)` | `{ field: { from, to } }` for changed fields only |
| `memoryAuditStore()` | for tests |

**Config:** set `strict: true` when the audit trail is a compliance requirement (action fails if the log can't be written).

**Conventions:** `action` = `entity.verb_past` (`project.created`, `user.role_changed`); `actorId: null` for system jobs; never put secrets or full documents in `metadata`.

**Integration:** Prisma model `AuditLog` (`audit_logs`) in the starter schema; wiring in `src/lib/audit.ts`.

**Testing:** `audit-log.test.ts`; services assert audit entries via `memoryAuditStore()`.
