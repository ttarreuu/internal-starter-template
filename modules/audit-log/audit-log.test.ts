import { describe, expect, it, vi } from 'vitest';
import { createAuditLogger, diffChanges, memoryAuditStore, type AuditStore } from '.';

const failingStore: AuditStore = { insert: () => Promise.reject(new Error('db down')) };

describe('createAuditLogger', () => {
  it('stores entries with a timestamp', async () => {
    const store = memoryAuditStore();
    const at = new Date('2026-01-01T00:00:00Z');
    await createAuditLogger(store, { now: () => at }).log({
      actorId: 'u1',
      action: 'project.created',
      entity: 'project',
      entityId: 'p1',
    });
    expect(store.entries).toEqual([
      {
        actorId: 'u1',
        action: 'project.created',
        entity: 'project',
        entityId: 'p1',
        createdAt: at,
      },
    ]);
  });

  it('does not throw by default when the store fails', async () => {
    const onError = vi.fn();
    const logger = createAuditLogger(failingStore, { onError });
    await expect(logger.log({ actorId: null, action: 'x', entity: 'y' })).resolves.toBeUndefined();
    expect(onError).toHaveBeenCalledOnce();
  });

  it('throws in strict mode', async () => {
    const logger = createAuditLogger(failingStore, { strict: true, onError: () => {} });
    await expect(logger.log({ actorId: null, action: 'x', entity: 'y' })).rejects.toThrow(
      'db down',
    );
  });
});

describe('diffChanges', () => {
  it('returns changed fields only', () => {
    const before = { name: 'A', status: 'PLANNED', due: new Date('2026-01-01') };
    const after = { name: 'A', status: 'ACTIVE', due: new Date('2026-01-01') };
    expect(diffChanges(before, after)).toEqual({ status: { from: 'PLANNED', to: 'ACTIVE' } });
  });

  it('ignores undefined (not provided) fields', () => {
    expect(diffChanges({ a: 1, b: 2 }, { a: undefined, b: 3 })).toEqual({ b: { from: 2, to: 3 } });
  });
});
