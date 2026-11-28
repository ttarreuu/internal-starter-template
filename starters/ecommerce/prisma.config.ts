import { defineConfig } from 'prisma/config';

try {
  process.loadEnvFile();
} catch {
  // no .env: use real environment variables
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  // CLI (migrate, studio) uses the direct connection. The app uses DATABASE_URL (pooled) in src/lib/db.ts.
  // `prisma generate` doesn't need a database, so a missing URL is fine there.
  datasource: { url: process.env.DIRECT_URL ?? process.env.DATABASE_URL },
});
