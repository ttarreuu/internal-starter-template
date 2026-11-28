import { PageHeader } from '@/components/page-header';
import { createProductAction } from '@/features/catalog/actions';
import { ProductForm } from '@/features/catalog/components/product-form';
import { listCategories } from '@/features/catalog/queries';

export const metadata = { title: 'Produk baru' };

export default async function NewProductPage() {
  const categories = await listCategories();
  return (
    <>
      <PageHeader title="Produk baru" />
      <ProductForm action={createProductAction} categories={categories} />
    </>
  );
}
