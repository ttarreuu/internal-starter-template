/**
 * Sample catalog for development: `bun run db:seed`. Safe to re-run (skips when products exist).
 */
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL }),
});

const categories = [
  { name: 'Kopi', slug: 'kopi', sortOrder: 1 },
  { name: 'Teh', slug: 'teh', sortOrder: 2 },
  { name: 'Camilan', slug: 'camilan', sortOrder: 3 },
];

const products = [
  {
    name: 'Kopi Arabika Gayo 250g',
    slug: 'kopi-arabika-gayo-250g',
    category: 'kopi',
    price: 85_000,
    compareAtPrice: 95_000,
    stock: 40,
    sku: 'KOP-GAYO-250',
    isFeatured: true,
  },
  {
    name: 'Kopi Robusta Lampung 500g',
    slug: 'kopi-robusta-lampung-500g',
    category: 'kopi',
    price: 70_000,
    stock: 25,
    sku: 'KOP-LPG-500',
    isFeatured: true,
  },
  {
    name: 'Kopi Toraja Kalosi 250g',
    slug: 'kopi-toraja-kalosi-250g',
    category: 'kopi',
    price: 98_000,
    stock: 3,
    sku: 'KOP-TRJ-250',
    isFeatured: true,
  },
  {
    name: 'Teh Melati Tubruk 100g',
    slug: 'teh-melati-tubruk-100g',
    category: 'teh',
    price: 18_000,
    stock: 100,
    sku: 'TEH-MLT-100',
    isFeatured: true,
  },
  {
    name: 'Teh Hijau Gambung 50g',
    slug: 'teh-hijau-gambung-50g',
    category: 'teh',
    price: 32_000,
    stock: 0,
    sku: 'TEH-GMB-50',
  },
  {
    name: 'Keripik Singkong Balado',
    slug: 'keripik-singkong-balado',
    category: 'camilan',
    price: 15_000,
    stock: 60,
    sku: 'CML-KSB-01',
  },
];

async function main() {
  if ((await db.product.count()) > 0) {
    console.info('Products already exist; skipping seed.');
    return;
  }
  for (const c of categories) {
    await db.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
  }
  const bySlug = new Map((await db.category.findMany()).map((c) => [c.slug, c.id]));
  await db.product.createMany({
    data: products.map(({ category, ...p }) => ({
      ...p,
      description: `${p.name}. Produk lokal pilihan, dikemas rapi dan dikirim dari Jakarta.`,
      categoryId: bySlug.get(category),
    })),
  });
  console.info(`Seeded ${categories.length} categories and ${products.length} products.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
