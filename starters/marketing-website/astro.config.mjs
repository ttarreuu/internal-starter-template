// @ts-check
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, envField } from 'astro/config';

// Make SITE_URL from .env available here (astro.config doesn't load .env by itself).
try {
  process.loadEnvFile();
} catch {
  // no .env file: rely on real environment variables (CI / hosting)
}

export default defineConfig({
  // Canonical URLs, sitemap and Open Graph tags are built from this.
  site: process.env.SITE_URL ?? 'http://localhost:4321',

  // Pages are static by default. Only routes with `export const prerender = false`
  // (src/pages/api/contact.ts) run on the server. Swap the adapter for your host:
  // @astrojs/vercel, @astrojs/netlify or @astrojs/cloudflare.
  output: 'static',
  adapter: node({ mode: 'standalone' }),

  integrations: [sitemap({ filter: (page) => !page.includes('/thank-you') })],

  env: {
    schema: {
      CONTACT_WEBHOOK_URL: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
        url: true,
      }),
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },
});
