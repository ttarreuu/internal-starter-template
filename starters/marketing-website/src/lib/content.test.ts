import { describe, expect, it } from 'vitest';
import {
  getFaqs,
  getPricingPlans,
  getProject,
  getProjects,
  getServices,
  getTestimonials,
} from './content';

// Content errors (typo in a JSON file) should fail `bun run test`, not only the build.
describe('content', () => {
  it('every content file matches its schema', async () => {
    await expect(getServices()).resolves.not.toHaveLength(0);
    await expect(getTestimonials()).resolves.toBeDefined();
    await expect(getFaqs()).resolves.toBeDefined();
    await expect(getPricingPlans()).resolves.toBeDefined();
    await expect(getProjects()).resolves.toBeDefined();
  });

  it('ids are unique per file (they are URL slugs and form values)', async () => {
    for (const items of await Promise.all([
      getServices(),
      getTestimonials(),
      getFaqs(),
      getPricingPlans(),
      getProjects(),
    ])) {
      const ids = items.map((i) => i.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('sorts projects newest first and filters featured', async () => {
    const all = await getProjects();
    const dates = all.map((p) => p.date.getTime());
    expect(dates).toEqual([...dates].sort((a, b) => b - a));
    const featured = await getProjects({ featuredOnly: true, limit: 1 });
    expect(featured.length).toBeLessThanOrEqual(1);
    expect(featured.every((p) => p.featured)).toBe(true);
    await expect(getProject('does-not-exist')).resolves.toBeUndefined();
  });
});
