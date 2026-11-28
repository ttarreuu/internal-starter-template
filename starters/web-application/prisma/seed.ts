/**
 * Sample data for development: `bun run db:seed`.
 * Users come from Supabase Auth, so sign up once first; projects are attached to that user.
 */
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL }),
});

async function main() {
  const owner = await db.user.findFirst({ orderBy: { createdAt: 'asc' } });
  if (!owner) {
    console.info('No users yet. Sign up in the app first, then run `bun run db:seed` again.');
    return;
  }
  if ((await db.project.count()) > 0) {
    console.info('Projects already exist; skipping seed.');
    return;
  }
  const day = 24 * 60 * 60 * 1000;
  await db.project.createMany({
    data: [
      {
        name: 'Website Company Profile',
        status: 'ACTIVE',
        budget: 15_000_000,
        dueDate: new Date(Date.now() + 14 * day),
        ownerId: owner.id,
      },
      {
        name: 'Aplikasi Kasir Toko',
        status: 'PLANNED',
        budget: 45_000_000,
        dueDate: new Date(Date.now() + 60 * day),
        ownerId: owner.id,
      },
      {
        name: 'Integrasi Payment Gateway',
        status: 'ON_HOLD',
        budget: 8_000_000,
        ownerId: owner.id,
      },
      {
        name: 'Migrasi Server',
        status: 'COMPLETED',
        budget: 5_000_000,
        dueDate: new Date(Date.now() - 7 * day),
        ownerId: owner.id,
      },
    ],
  });
  console.info(`Seeded 4 projects for ${owner.email}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
