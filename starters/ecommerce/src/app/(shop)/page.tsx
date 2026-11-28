import { organizationJsonLd, serializeJsonLd } from '@webscale/core/seo';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ProductGrid } from '@/features/catalog/components/product-card';
import { listCategories, listFeaturedProducts } from '@/features/catalog/queries';
import { pageMetadata } from '@/lib/seo';
import { siteConfig, store } from '@/lib/store';

export const metadata = pageMetadata();

export default async function HomePage() {
  const [featured, categories] = await Promise.all([listFeaturedProducts(8), listCategories()]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd(siteConfig())) }}
      />
      <section className="rounded-2xl bg-muted/60 px-6 py-14 text-center sm:py-20">
        <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-5xl">{store.name}</h1>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">{store.description}</p>
        <Button asChild size="lg" className="mt-8">
          <Link href="/products">Belanja sekarang</Link>
        </Button>
      </section>

      {categories.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-semibold">Kategori</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {categories.map((c) => (
              <li key={c.id}>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/products?category=${c.slug}`}>{c.name}</Link>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-12">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-semibold">Produk pilihan</h2>
          <Link href="/products" className="text-sm text-primary hover:underline">
            Lihat semua
          </Link>
        </div>
        <div className="mt-6">
          {featured.length ? (
            <ProductGrid products={featured} />
          ) : (
            <p className="text-sm text-muted-foreground">Belum ada produk pilihan.</p>
          )}
        </div>
      </section>
    </>
  );
}
