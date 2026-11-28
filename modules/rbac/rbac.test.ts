import { describe, expect, it } from 'vitest';
import { createRbac } from '.';

const rbac = createRbac({
  roles: {
    ADMIN: '*',
    MANAGER: ['project:read', 'project:create', 'project:update:any'],
    MEMBER: ['project:read', 'project:create', 'project:update:own'],
  },
});

describe('rbac', () => {
  it('grants wildcard roles everything', () => {
    expect(rbac.can('ADMIN', 'project:update:any')).toBe(true);
  });

  it('checks explicit grants', () => {
    expect(rbac.can('MEMBER', 'project:read')).toBe(true);
    expect(rbac.can('MEMBER', 'project:update:any')).toBe(false);
  });

  it('assert throws FORBIDDEN', () => {
    expect(() => rbac.assert('MEMBER', 'project:update:any')).toThrowError(
      expect.objectContaining({ code: 'FORBIDDEN', status: 403 }),
    );
  });

  describe('assertOwnOrAny', () => {
    const perms = { own: 'project:update:own', any: 'project:update:any' } as const;

    it('allows owners with the own permission', () => {
      expect(() => rbac.assertOwnOrAny({ id: 'u1', role: 'MEMBER' }, 'u1', perms)).not.toThrow();
    });
    it('blocks non-owners without the any permission', () => {
      expect(() => rbac.assertOwnOrAny({ id: 'u1', role: 'MEMBER' }, 'u2', perms)).toThrow();
    });
    it('allows the any permission regardless of owner', () => {
      expect(() => rbac.assertOwnOrAny({ id: 'm', role: 'MANAGER' }, 'u2', perms)).not.toThrow();
    });
  });
});
