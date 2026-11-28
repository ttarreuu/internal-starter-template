/**
 * Content schemas. Content is read only through src/lib/content.ts,
 * so moving to a headless CMS means changing that file (or these loaders), not the pages.
 */
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const services = defineCollection({
  loader: file('src/content/services.json'),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** Emoji or short text icon. Replace with an icon set if the design needs it. */
    icon: z.string().optional(),
    order: z.number().default(0),
  }),
});

const testimonials = defineCollection({
  loader: file('src/content/testimonials.json'),
  schema: z.object({
    quote: z.string(),
    name: z.string(),
    role: z.string().optional(),
    company: z.string().optional(),
    avatar: z.string().optional(),
  }),
});

const faqs = defineCollection({
  loader: file('src/content/faqs.json'),
  schema: z.object({
    question: z.string(),
    answer: z.string(),
    order: z.number().default(0),
  }),
});

const pricing = defineCollection({
  loader: file('src/content/pricing.json'),
  schema: z.object({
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
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    client: z.string().optional(),
    cover: z.string(),
    tags: z.array(z.string()).default([]),
    date: z.coerce.date(),
    featured: z.boolean().default(false),
  }),
});

export const collections = { services, testimonials, faqs, pricing, projects };
