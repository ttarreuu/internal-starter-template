import { breadcrumbJsonLd } from '@webscale/core/seo';
import { formatDate } from '@webscale/core/utils';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/json-ld';
import { Cta } from '@/components/sections/cta';
import { primaryCta, site } from '@/config/site';
import { getProject, getProjects } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

// Every project is prerendered at build time; unknown slugs are a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: PageProps<'/portfolio/[slug]'>) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};
  return pageMetadata({
    title: project.title,
    description: project.summary,
    image: project.cover,
    type: 'article',
    path: `/portfolio/${project.id}`,
  });
}

export default async function ProjectPage({ params }: PageProps<'/portfolio/[slug]'>) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(site, [
          { name: 'Beranda', path: '/' },
          { name: 'Portofolio', path: '/portfolio' },
          { name: project.title, path: `/portfolio/${project.id}` },
        ])}
      />
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <nav className="mb-6 text-sm text-muted-foreground" aria-label="Breadcrumb">
          <Link href="/portfolio" className="hover:text-foreground">
            ← Portofolio
          </Link>
        </nav>
        <h1 className="text-4xl font-bold tracking-tight text-balance">{project.title}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{project.summary}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {project.client && <span>{project.client} · </span>}
          <time dateTime={project.date.toISOString()}>{formatDate(project.date, site.locale)}</time>
        </p>
        <Image
          src={project.cover}
          alt=""
          width={1200}
          height={800}
          sizes="(min-width: 768px) 720px, 100vw"
          className="mt-8 aspect-[3/2] w-full rounded-xl object-cover"
          priority
        />
        <div className="mt-10 space-y-4">
          {project.body.map((block, i) => (
            <section key={block.heading ?? i} className="space-y-4">
              {block.heading && <h2 className="mt-8 text-2xl font-semibold">{block.heading}</h2>}
              {block.paragraphs.map((p) => (
                <p key={p} className="text-pretty text-muted-foreground">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      </article>
      <Cta title="Punya proyek serupa?" cta={primaryCta} />
    </>
  );
}
