/**
 * Content access layer: the only place pages get content from.
 * CMS integration: reimplement these functions (or swap the loaders in
 * src/content.config.ts for a CMS loader) and the pages keep working.
 */
import { getCollection, getEntry } from 'astro:content';

const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;

export async function getServices() {
  return (await getCollection('services')).sort(byOrder);
}

export async function getTestimonials() {
  return getCollection('testimonials');
}

export async function getFaqs() {
  return (await getCollection('faqs')).sort(byOrder);
}

export async function getPricingPlans() {
  return (await getCollection('pricing')).sort(byOrder);
}

export async function getProjects(options: { featuredOnly?: boolean; limit?: number } = {}) {
  const projects = (await getCollection('projects'))
    .filter((p) => !options.featuredOnly || p.data.featured)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
  return options.limit ? projects.slice(0, options.limit) : projects;
}

export async function getProject(id: string) {
  return getEntry('projects', id);
}
