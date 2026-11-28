/**
 * Permission matrix. The single place that decides who can do what.
 * Add a permission here, then check it in the service (rbac.assert / assertOwnOrAny).
 */
import { createRbac } from '@webscale/modules/rbac';
import type { Role } from '@/generated/prisma/enums';

export const PERMISSIONS = [
  'dashboard:view',
  'project:read',
  'project:create',
  'project:update:own',
  'project:update:any',
  'project:delete:own',
  'project:delete:any',
  'report:export',
  'user:manage',
  'audit:read',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const rbac = createRbac<Role, Permission>({
  roles: {
    ADMIN: '*',
    MANAGER: [
      'dashboard:view',
      'project:read',
      'project:create',
      'project:update:any',
      'project:delete:any',
      'report:export',
      'audit:read',
    ],
    MEMBER: [
      'dashboard:view',
      'project:read',
      'project:create',
      'project:update:own',
      'project:delete:own',
    ],
  },
});

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Admin',
  MANAGER: 'Manager',
  MEMBER: 'Member',
};
