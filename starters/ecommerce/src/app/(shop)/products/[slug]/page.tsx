import { breadcrumbJsonLd, productJsonLd, serializeJsonLd } from '@webscale/core/seo';
import { minorToMajor } from '@webscale/core/utils';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddToCart } from '@/features/cart/components/add-to-cart';
import { Price } from '@/features/catalog/components/price';
import { ProductImage } from '@/features/catalog/components/product-image';
import { getProductBySlug } from '@/features/catalog/queries';
import { pageMetadata } from '@/lib/seo';
import { siteConfig, store } from '@/lib/store';

export async function generateMetadata({ params }: PageProps<'/products/[slug]'>) {
  const product = await getProductBySlug((await params).slug);
  if (!product) return pageMetadata({ title: 'Produk tidak ditemukan', noindex: true });
  return pageMetadata({
    title: product.name,
    description: product.description?.slice(0, 160) ?? undefined,
    path: `/products/${product.slug}`,
    image: product.imageUrl ?? undefined,
  });
}

export default async function ProductPage({ params }: PageProps<'/products/[slug]'>) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();

  const site = siteConfig();
  const path = `/products/${product.slug}`;
  const jsonLd = [
    productJsonLd(site, {
      name: product.name,
      description: product.description ?? undefined,
      path,
      images: product.imageUrl ? [product.imageUrl] : undefined,
      sku: product.sku ?? undefined,
      price: minorToMajor(product.price, store.currency),
      currency: store.currency,
      inStock: product.stock > 0,
    }),
    breadcrumbJsonLd(site, [
      { name: 'Beranda', path: '/' },
      ...(product.category
        ? [{ name: product.category.name, path: `/products?category=${product.category.slug}` }]
        : []),
      { name: product.name, path },
    ]),
  ];

  return (
    <article className="grid gap-10 md:grid-cols-2">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <ProductImage
        src={product.imageUrl}
        alt={product.name}
        priority
        className="aspect-square w-full rounded-xl border"
      />
      <div>
        {product.category && (
          <Link
            href={`/products?category=${product.category.slug}`}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            {product.category.name}
          </Link>
        )}
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{product.name}</h1>
        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="mt-4 text-2xl"
        />
        <p className="mt-2 text-sm text-muted-foreground">
          {product.stock > 0 ? `Stok: ${product.stock}` : 'Stok habis'}
          {product.sku && ` · SKU ${product.sku}`}
        </p>
        <div className="mt-6">
          <AddToCart
            productId={product.id}
            max={Math.min(product.stock, store.maxQuantityPerItem)}
          />
        </div>
        {product.description && (
          <div className="mt-8 space-y-3 whitespace-pre-line text-muted-foreground">
            {product.description}
          </div>
        )}
      </div>
    </article>
  );
}
