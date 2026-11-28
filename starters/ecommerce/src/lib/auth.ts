/**
 * Current user = verified Supabase identity + app profile from the database.
 * The storefront works without login; use getCurrentUser() there.
 * Admin pages: requireUser() then can(user, 'admin:access').
 */
import { AppError } from '@webscale/core/errors';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import type { Role } from '@/generated/prisma/enums';
import { env } from '@/env';
import { db } from '@/lib/db';
import { rbac, type Permission } from '@/lib/rbac';
import { getAuthProvider } from '@/lib/supabase';

export interface CurrentUser {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: Role;
}

type SessionState =
  { status: 'anonymous' } | { status: 'inactive' } | { status: 'active'; user: CurrentUser };

const getSession = cache(async (): Promise<SessionState> => {
  const identity = await (await getAuthProvider()).getIdentity();
  if (!identity) return { status: 'anonymous' };

  const select = {
    id: true,
    email: true,
    name: true,
    phone: true,
    role: true,
    isActive: true,
  } as const;
  let profile = await db.user.findUnique({ where: { id: identity.id }, select });

  if (!profile) {
    const isInitialAdmin =
      env().INITIAL_ADMIN_EMAIL?.toLowerCase() === identity.email.toLowerCase();
    profile = await db.user.upsert({
      where: { id: identity.id },
      update: {},
      create: {
        id: identity.id,
        email: identity.email,
        role: isInitialAdmin ? 'ADMIN' : 'CUSTOMER',
      },
      select,
    });
  }

  if (!profile.isActive) return { status: 'inactive' };
  const { isActive: _isActive, ...user } = profile;
  return { status: 'active', user };
});

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getSession();
  return session.status === 'active' ? session.user : null;
}

export async function requireUser(next?: string): Promise<CurrentUser> {
  const session = await getSession();
  if (session.status === 'active') return session.user;
  if (session.status === 'inactive') redirect('/auth/signout?reason=inactive');
  redirect(next ? `/login?next=${encodeURIComponent(next)}` : '/login');
}

export async function requireApiUser(permission?: Permission): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw AppError.unauthorized();
  if (permission) rbac.assert(user.role, permission);
  return user;
}

export function can(user: CurrentUser | null, permission: Permission): boolean {
  return Boolean(user && rbac.can(user.role, permission));
}
