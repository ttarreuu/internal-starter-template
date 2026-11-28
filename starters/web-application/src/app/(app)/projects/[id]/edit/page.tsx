import { isAppError } from '@webscale/core/errors';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { Forbidden } from '@/components/forbidden';
import { PageHeader } from '@/components/page-header';
import { updateProjectAction } from '@/features/projects/actions';
import { ProjectForm } from '@/features/projects/components/project-form';
import { projectService } from '@/features/projects/server';
import { requireUser } from '@/lib/auth';

export const metadata = { title: 'Ubah project' };

export default async function EditProjectPage({ params }: PageProps<'/projects/[id]/edit'>) {
  const user = await requireUser();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const project = await projectService.get(user, id).catch((error: unknown) => {
    if (isAppError(error) && error.code === 'NOT_FOUND') notFound();
    throw error;
  });
  if (!projectService.canModify(user, project, 'update')) return <Forbidden />;

  return (
    <>
      <PageHeader title="Ubah project" description={project.name} />
      <ProjectForm action={updateProjectAction.bind(null, id)} defaultValues={project} />
    </>
  );
}
