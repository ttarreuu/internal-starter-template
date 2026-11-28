import { isAppError } from '@webscale/core/errors';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { PageHeader } from '@/components/page-header';
import { updateProductAction } from '@/features/catalog/actions';
import { getProductForAdmin } from '@/features/catalog/admin';
import { ProductForm } from '@/features/catalog/components/product-form';
import { listCategories } from '@/features/catalog/queries';
import { requireUser } from '@/lib/auth';

export const metadata = { title: 'Ubah produk' };

export default async function EditProductPage({ params }: PageProps<'/admin/products/[id]/edit'>) {
  const user = await requireUser();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const [product, categories] = await Promise.all([
    getProductForAdmin(user, id).catch((error: unknown) => {
      if (isAppError(error) && error.code === 'NOT_FOUND') notFound();
      throw error;
    }),
    listCategories(),
  ]);

  return (
    <>
      <PageHeader title="Ubah produk" description={product.name} />
      <ProductForm
        action={updateProductAction.bind(null, id)}
        categories={categories}
        defaultValues={product}
      />
    </>
  );
}
