'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { FormField, FormMessage, SubmitButton } from '@/components/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { ActionState } from '@/lib/action';

export interface ProductFormValues {
  name: string;
  slug: string;
  description: string | null;
  sku: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  imageUrl: string | null;
  categoryId: string | null;
  isActive: boolean;
  isFeatured: boolean;
}

export function ProductForm({
  action,
  categories,
  defaultValues,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  categories: { id: string; name: string }[];
  defaultValues?: ProductFormValues;
}) {
  const [state, formAction] = useActionState(action, null);
  const d = defaultValues;

  return (
    <form action={formAction} className="grid max-w-3xl gap-5 rounded-xl border bg-background p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField name="name" label="Nama produk" state={state}>
          <Input id="name" name="name" defaultValue={d?.name} required maxLength={150} />
        </FormField>
        <FormField
          name="slug"
          label="Slug URL"
          description="Kosongkan untuk dibuat otomatis."
          state={state}
        >
          <Input id="slug" name="slug" defaultValue={d?.slug} placeholder="kopi-gayo-250g" />
        </FormField>
      </div>

      <FormField name="description" label="Deskripsi" state={state}>
        <Textarea
          id="description"
          name="description"
          rows={5}
          defaultValue={d?.description ?? ''}
        />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-4">
        <FormField name="price" label="Harga (Rp)" state={state}>
          <Input
            id="price"
            name="price"
            type="number"
            min={1}
            step={1}
            defaultValue={d?.price}
            required
          />
        </FormField>
        <FormField name="compareAtPrice" label="Harga coret" state={state}>
          <Input
            id="compareAtPrice"
            name="compareAtPrice"
            type="number"
            min={1}
            step={1}
            defaultValue={d?.compareAtPrice ?? ''}
          />
        </FormField>
        <FormField name="stock" label="Stok" state={state}>
          <Input
            id="stock"
            name="stock"
            type="number"
            min={0}
            step={1}
            defaultValue={d?.stock ?? 0}
            required
          />
        </FormField>
        <FormField name="sku" label="SKU" state={state}>
          <Input id="sku" name="sku" defaultValue={d?.sku ?? ''} />
        </FormField>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField name="imageUrl" label="URL gambar" state={state}>
          <Input
            id="imageUrl"
            name="imageUrl"
            type="url"
            defaultValue={d?.imageUrl ?? ''}
            placeholder="https://…"
          />
        </FormField>
        <FormField name="categoryId" label="Kategori" state={state}>
          {/* Native select: submits an empty value for "none", which the schema maps to undefined. */}
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={d?.categoryId ?? ''}
            className="h-9 rounded-md border bg-transparent px-3 text-sm"
          >
            <option value="">Tanpa kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="isActive" defaultChecked={d?.isActive ?? true} /> Tampil di
          toko
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="isFeatured" defaultChecked={d?.isFeatured ?? false} /> Produk
          pilihan
        </label>
      </div>

      <FormMessage state={state} />
      <div className="flex gap-2">
        <SubmitButton>Simpan</SubmitButton>
        <Button variant="outline" asChild>
          <Link href="/admin/products">Batal</Link>
        </Button>
      </div>
    </form>
  );
}
