'use server';

import { z } from 'zod';
import { parseInput } from '@webscale/core/validation';
import { revalidatePath } from 'next/cache';
import { Role } from '@/generated/prisma/enums';
import { actionError, actionOk, type ActionState } from '@/lib/action';
import { requireUser } from '@/lib/auth';
import { userService } from './server';

const roleSchema = z.object({ userId: z.uuid(), role: z.enum(Role) });
const activeSchema = z.object({ userId: z.uuid(), isActive: z.boolean() });

export async function changeRoleAction(userId: string, role: string): Promise<ActionState> {
  try {
    const user = await requireUser();
    const input = parseInput(roleSchema, { userId, role });
    await userService.changeRole(user, input.userId, input.role);
  } catch (error) {
    return actionError(error);
  }
  revalidatePath('/users');
  return actionOk('Peran diperbarui');
}

export async function setActiveAction(userId: string, isActive: boolean): Promise<ActionState> {
  try {
    const user = await requireUser();
    const input = parseInput(activeSchema, { userId, isActive });
    await userService.setActive(user, input.userId, input.isActive);
  } catch (error) {
    return actionError(error);
  }
  revalidatePath('/users');
  return actionOk(isActive ? 'Pengguna diaktifkan' : 'Pengguna dinonaktifkan');
}
