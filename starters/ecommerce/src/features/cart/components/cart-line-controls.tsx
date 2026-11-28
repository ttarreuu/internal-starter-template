'use client';

import { Minus, Plus, Trash2 } from 'lucide-react';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { updateCartLineAction } from '../actions';

export function CartLineControls({
  productId,
  quantity,
  max,
}: {
  productId: string;
  quantity: number;
  max: number;
}) {
  const [pending, startTransition] = useTransition();
  const set = (next: number) =>
    startTransition(async () => {
      const result = await updateCartLineAction(productId, next);
      if (!result?.ok) toast.error(result?.message ?? 'Gagal memperbarui keranjang');
    });

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="outline"
        size="icon-sm"
        disabled={pending || quantity <= 1}
        onClick={() => set(quantity - 1)}
        aria-label="Kurangi"
      >
        <Minus />
      </Button>
      <span className="w-8 text-center text-sm tabular-nums">{quantity}</span>
      <Button
        variant="outline"
        size="icon-sm"
        disabled={pending || quantity >= max}
        onClick={() => set(quantity + 1)}
        aria-label="Tambah"
      >
        <Plus />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        disabled={pending}
        onClick={() => set(0)}
        aria-label="Hapus"
      >
        <Trash2 />
      </Button>
    </div>
  );
}
