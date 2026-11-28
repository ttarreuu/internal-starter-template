/** Permission matrix. CUSTOMER has no admin permissions; customer-owned data is checked by ownership. */
import { createRbac } from '@webscale/modules/rbac';
import type { Role } from '@/generated/prisma/enums';

export const PERMISSIONS = [
  'admin:access',
  'product:manage',
  'order:read',
  'order:manage',
  'report:export',
  'user:manage',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const rbac = createRbac<Role, Permission>({
  roles: {
    ADMIN: '*',
    STAFF: ['admin:access', 'product:manage', 'order:read', 'order:manage'],
    CUSTOMER: [],
  },
});
