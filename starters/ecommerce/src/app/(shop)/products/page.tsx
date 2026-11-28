import { Pagination } from '@/components/pagination';
import { SearchInput, SelectFilter } from '@/components/url-filters';
import { ProductGrid } from '@/features/catalog/components/product-card';
import { listCategories, listProducts } from '@/features/catalog/queries';
import { catalogQuerySchema } from '@/features/catalog/schema';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Semua produk',
  path: '/products',
});

export default async function ProductsPage({ searchParams }: PageProps<'/products'>) {
  const params = await searchParams;
  const parsed = catalogQuerySchema.safeParse(params);
  const query = parsed.success ? parsed.data : catalogQuerySchema.parse({});
  const [result, categories] = await Promise.all([listProducts(query), listCategories()]);
  const activeCategory = categories.find((c) => c.slug === query.category);

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">
        {activeCategory?.name ?? 'Semua produk'}
      </h1>
      <div className="mt-6 mb-8 flex flex-col gap-2 sm:flex-row">
        <SearchInput placeholder="Cari produk…" />
        <SelectFilter
          param="category"
          allLabel="Semua kategori"
          options={categories.map((c) => ({ value: c.slug, label: c.name }))}
        />
        <SelectFilter
          param="sort"
          allLabel="Terbaru"
          options={[
            { value: 'price-asc', label: 'Harga terendah' },
            { value: 'price-desc', label: 'Harga tertinggi' },
          ]}
        />
      </div>
      {result.items.length ? (
        <ProductGrid products={result.items} />
      ) : (
        <p className="py-16 text-center text-muted-foreground">Produk tidak ditemukan.</p>
      )}
      {result.totalPages > 1 && (
        <Pagination
          page={result.page}
          totalPages={result.totalPages}
          total={result.total}
          searchParams={params}
        />
      )}
    </>
  );
}
