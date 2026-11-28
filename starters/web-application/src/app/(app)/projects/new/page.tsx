import { Forbidden } from '@/components/forbidden';
import { PageHeader } from '@/components/page-header';
import { createProjectAction } from '@/features/projects/actions';
import { ProjectForm } from '@/features/projects/components/project-form';
import { can, requireUser } from '@/lib/auth';

export const metadata = { title: 'Project baru' };

export default async function NewProjectPage() {
  const user = await requireUser();
  if (!can(user, 'project:create')) return <Forbidden />;

  return (
    <>
      <PageHeader title="Project baru" />
      <ProjectForm action={createProjectAction} submitLabel="Buat project" />
    </>
  );
}
