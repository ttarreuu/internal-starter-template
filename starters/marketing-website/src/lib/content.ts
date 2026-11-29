/**
 * Content access layer: the only place pages get content from.
 * Content lives in src/content/*.json and is validated against these schemas when it is read
 * (at build time for static pages; `content.test.ts` checks it in `bun run test`).
 * CMS integration: reimplement the getters (fetch + parse with the same schemas). Pages stay unchanged.
 */
import { z } from 'zod';
import faqsJson from '@/content/faqs.json';
import pricingJson from '@/content/pricing.json';
import projectsJson from '@/content/projects.json';
import servicesJson from '@/content/services.json';
import testimonialsJson from '@/content/testimonials.json';

const id = z.string().regex(/^[a-z0-9-]+$/, 'lowercase-kebab id');

export const serviceSchema = z.object({
  id,
  title: z.string(),
  description: z.string(),
  /** Icon name from `src/components/ui/icon.tsx` (e.g. `home`), or a short text/emoji fallback. */
  icon: z.string().optional(),
  order: z.number().default(0),
});

export const testimonialSchema = z.object({
  id,
  quote: z.string(),
  name: z.string(),
  role: z.string().optional(),
  company: z.string().optional(),
  avatar: z.string().optional(),
});

export const faqSchema = z.object({
  id,
  question: z.string(),
  answer: z.string(),
  order: z.number().default(0),
});

export const pricingPlanSchema = z.object({
  id,
  name: z.string(),
  description: z.string().optional(),
  /** Integer minor units (IDR: whole rupiah). Omit for "contact us" plans. */
  price: z.number().int().nonnegative().optional(),
  priceLabel: z.string().optional(),
  period: z.string().optional(),
  features: z.array(z.string()),
  cta: z.object({ label: z.string(), href: z.string() }),
  highlighted: z.boolean().default(false),
  order: z.number().default(0),
});

export const projectSchema = z.object({
  /** URL slug: /portfolio/<id> */
  id,
  title: z.string(),
  summary: z.string(),
  client: z.string().optional(),
  cover: z.string(),
  tags: z.array(z.string()).default([]),
  date: z.coerce.date(),
  featured: z.boolean().default(false),
  /** Case study body: blocks of an optional heading + paragraphs. */
  body: z
    .array(z.object({ heading: z.string().optional(), paragraphs: z.array(z.string()) }))
    .default([]),
});

export type Service = z.output<typeof serviceSchema>;
export type Testimonial = z.output<typeof testimonialSchema>;
export type Faq = z.output<typeof faqSchema>;
export type PricingPlan = z.output<typeof pricingPlanSchema>;
export type Project = z.output<typeof projectSchema>;

/** Parses a content file; a broken entry fails the build with the file name in the message. */
function load<S extends z.ZodType>(file: string, schema: S, data: unknown): z.output<S>[] {
  const result = z.array(schema).safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid content in src/content/${file}:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

export async function getServices(): Promise<Service[]> {
  return load('services.json', serviceSchema, servicesJson).sort(byOrder);
}

export async function getTestimonials(): Promise<Testimonial[]> {
  return load('testimonials.json', testimonialSchema, testimonialsJson);
}

export async function getFaqs(): Promise<Faq[]> {
  return load('faqs.json', faqSchema, faqsJson).sort(byOrder);
}

export async function getPricingPlans(): Promise<PricingPlan[]> {
  return load('pricing.json', pricingPlanSchema, pricingJson).sort(byOrder);
}

export async function getProjects(
  options: { featuredOnly?: boolean; limit?: number } = {},
): Promise<Project[]> {
  const projects = load('projects.json', projectSchema, projectsJson)
    .filter((p) => !options.featuredOnly || p.featured)
    .sort((a, b) => b.date.getTime() - a.date.getTime());
  return options.limit ? projects.slice(0, options.limit) : projects;
}

export async function getProject(slug: string): Promise<Project | undefined> {
  return (await getProjects()).find((p) => p.id === slug);
}
