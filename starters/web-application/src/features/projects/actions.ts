'use server';

import { formDataToObject, parseInput } from '@webscale/core/validation';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { actionError, type ActionState } from '@/lib/action';
import { requireUser } from '@/lib/auth';
import { projectInputSchema } from './schema';
import { projectService } from './server';

export async function createProjectAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await requireUser();
    await projectService.create(user, parseInput(projectInputSchema, formDataToObject(formData)));
  } catch (error) {
    return actionError(error);
  }
  revalidatePath('/projects');
  redirect('/projects');
}

export async function updateProjectAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const user = await requireUser();
    await projectService.update(
      user,
      id,
      parseInput(projectInputSchema, formDataToObject(formData)),
    );
  } catch (error) {
    return actionError(error);
  }
  revalidatePath('/projects');
  redirect('/projects');
}

export async function deleteProjectAction(id: string): Promise<ActionState> {
  try {
    const user = await requireUser();
    await projectService.remove(user, id);
  } catch (error) {
    return actionError(error);
  }
  revalidatePath('/projects');
  return { ok: true, message: 'Project dihapus' };
}
