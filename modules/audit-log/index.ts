/**
 * Audit logging: who did what to which record, and when.
 * Storage is injected (AuditStore) so the module doesn't own the database schema.
 */

export interface AuditEntry {
  /** null for system actions (cron, webhooks). */
  actorId: string | null;
  /** Verb in past tense or dotted form: "project.created", "user.role_changed". */
  action: string;
  /** Entity type: "project", "user". */
  entity: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  ip?: string;
}

export interface AuditStore {
  insert(entry: AuditEntry & { createdAt: Date }): Promise<void>;
}

export interface AuditLogger {
  log(entry: AuditEntry): Promise<void>;
}

export interface AuditLoggerOptions {
  /**
   * strict: a failed audit write throws (use when the audit trail is a compliance requirement).
   * Default false: failures are reported and the business action continues.
   */
  strict?: boolean;
  onError?: (error: unknown, entry: AuditEntry) => void;
  now?: () => Date;
}

export function createAuditLogger(
  store: AuditStore,
  options: AuditLoggerOptions = {},
): AuditLogger {
  const now = options.now ?? (() => new Date());
  const onError =
    options.onError ??
    ((error, entry) => console.error('[audit] write failed', entry.action, error));

  return {
    async log(entry) {
      try {
        await store.insert({ ...entry, createdAt: now() });
      } catch (error) {
        onError(error, entry);
        if (options.strict) throw error;
      }
    },
  };
}

/**
 * Returns only the fields that changed, as { field: { from, to } }.
 * Use as audit metadata for updates. Dates are compared by value.
 */
export function diffChanges<T extends Record<string, unknown>>(
  before: T,
  after: Partial<T>,
): Record<string, { from: unknown; to: unknown }> {
  const changes: Record<string, { from: unknown; to: unknown }> = {};
  for (const key of Object.keys(after)) {
    const from = before[key];
    const to = after[key];
    if (to === undefined) continue;
    const same =
      from instanceof Date && to instanceof Date ? from.getTime() === to.getTime() : from === to;
    if (!same) changes[key] = { from, to };
  }
  return changes;
}

/** In-memory store for tests and local prototypes. */
export function memoryAuditStore(): AuditStore & { entries: (AuditEntry & { createdAt: Date })[] } {
  const entries: (AuditEntry & { createdAt: Date })[] = [];
  return {
    entries,
    async insert(entry) {
      entries.push(entry);
    },
  };
}
