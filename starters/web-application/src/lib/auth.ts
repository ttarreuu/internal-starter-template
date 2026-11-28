/**
 * Current user = verified Supabase identity + app profile (role, active flag) from the database.
 * Pages:   const user = await requireUser();
 * Actions: same; then pass `user` to the service, which checks permissions.
 * API:     const user = await requireApiUser();  (throws 401 instead of redirecting)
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
  role: Role;
}

type SessionState =
  { status: 'anonymous' } | { status: 'inactive' } | { status: 'active'; user: CurrentUser };

/** Cached per request, so layouts, pages and actions share one lookup. */
const getSession = cache(async (): Promise<SessionState> => {
  const identity = await (await getAuthProvider()).getIdentity();
  if (!identity) return { status: 'anonymous' };

  const select = { id: true, email: true, name: true, role: true, isActive: true } as const;
  let profile = await db.user.findUnique({ where: { id: identity.id }, select });

  if (!profile) {
    // First sign-in: create the app profile. Upsert guards against parallel first requests.
    const isInitialAdmin =
      env().INITIAL_ADMIN_EMAIL?.toLowerCase() === identity.email.toLowerCase();
    profile = await db.user.upsert({
      where: { id: identity.id },
      update: {},
      create: { id: identity.id, email: identity.email, role: isInitialAdmin ? 'ADMIN' : 'MEMBER' },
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

/** For pages and server actions. Redirects to login (or signs out deactivated users). */
export async function requireUser(): Promise<CurrentUser> {
  const session = await getSession();
  if (session.status === 'active') return session.user;
  if (session.status === 'inactive') redirect('/auth/signout?reason=inactive');
  redirect('/login');
}

/** For route handlers: throws AppError (401/403), which handleApi turns into JSON. */
export async function requireApiUser(permission?: Permission): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw AppError.unauthorized();
  if (permission) rbac.assert(user.role, permission);
  return user;
}

export function can(user: CurrentUser, permission: Permission): boolean {
  return rbac.can(user.role, permission);
}
