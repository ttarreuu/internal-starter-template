import Link from 'next/link';
import type { ProductCardData } from '../queries';
import { Price } from './price';
import { ProductImage } from './product-image';

export function ProductCard({ product }: { product: ProductCardData }) {
  const soldOut = product.stock <= 0;
  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-lg border">
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          className="aspect-square w-full transition-transform duration-300 group-hover:scale-105"
        />
        {soldOut && (
          <span className="absolute top-2 left-2 rounded bg-background/90 px-2 py-0.5 text-xs font-medium">
            Stok habis
          </span>
        )}
      </div>
      <h3 className="mt-3 line-clamp-2 text-sm font-medium group-hover:underline">
        {product.name}
      </h3>
      <Price price={product.price} compareAtPrice={product.compareAtPrice} className="mt-1" />
    </Link>
  );
}

export function ProductGrid({ products }: { products: ProductCardData[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <li key={p.id}>
          <ProductCard product={p} />
        </li>
      ))}
    </ul>
  );
}
