/**
 * Role-based access control. Roles map to permission strings ("resource:action").
 * Define the matrix once per app (e.g. src/lib/rbac.ts) and check it in services.
 */
import { AppError } from '@webscale/core/errors';

/** "*" grants every permission. */
export type RoleGrants<P extends string> = readonly P[] | '*';

export interface RbacConfig<R extends string, P extends string> {
  roles: Record<R, RoleGrants<P>>;
}

export interface Subject<R extends string> {
  id: string;
  role: R;
}

export interface Rbac<R extends string, P extends string> {
  can(role: R, permission: P): boolean;
  /** Throws AppError(FORBIDDEN) when the role lacks the permission. */
  assert(role: R, permission: P): void;
  /**
   * Ownership-aware check: passes with `anyPermission` (e.g. "project:update:any"),
   * or with `ownPermission` when the subject owns the resource.
   */
  assertOwnOrAny(subject: Subject<R>, ownerId: string, permissions: { own: P; any: P }): void;
  permissionsOf(role: R): readonly P[] | '*';
}

export function createRbac<const R extends string, const P extends string>(
  config: RbacConfig<R, P>,
): Rbac<R, P> {
  const can = (role: R, permission: P) => {
    const grants = config.roles[role];
    if (!grants) return false;
    return grants === '*' || grants.includes(permission);
  };

  return {
    can,
    assert(role, permission) {
      if (!can(role, permission)) throw AppError.forbidden();
    },
    assertOwnOrAny(subject, ownerId, { own, any }) {
      if (can(subject.role, any)) return;
      if (subject.id === ownerId && can(subject.role, own)) return;
      throw AppError.forbidden();
    },
    permissionsOf(role) {
      return config.roles[role] ?? [];
    },
  };
}
