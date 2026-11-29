import { Portfolio } from '@/components/sections/portfolio';
import { getProjects } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Portofolio',
  description: 'Kumpulan proyek desain interior yang telah kami kerjakan.',
  path: '/portfolio',
});

export default async function PortfolioPage() {
  const projects = await getProjects();
  return (
    <Portfolio
      title="Portofolio"
      description="Beberapa proyek yang telah kami selesaikan."
      items={projects.map((p) => ({ ...p, href: `/portfolio/${p.id}` }))}
    />
  );
}
