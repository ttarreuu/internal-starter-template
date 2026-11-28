'use client';

import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { addToCartAction } from '../actions';

export function AddToCart({ productId, max }: { productId: string; max: number }) {
  const [quantity, setQuantity] = useState(1);
  const [pending, startTransition] = useTransition();

  if (max <= 0) {
    return (
      <Button disabled size="lg" className="w-full sm:w-auto">
        Stok habis
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-md border" role="group" aria-label="Jumlah">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          disabled={quantity <= 1}
          aria-label="Kurangi"
        >
          <Minus />
        </Button>
        <span className="w-10 text-center tabular-nums" aria-live="polite">
          {quantity}
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setQuantity((q) => Math.min(max, q + 1))}
          disabled={quantity >= max}
          aria-label="Tambah"
        >
          <Plus />
        </Button>
      </div>
      <Button
        size="lg"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await addToCartAction(productId, quantity);
            if (result?.ok) toast.success(result.message);
            else toast.error(result?.message ?? 'Gagal menambahkan');
          })
        }
      >
        <ShoppingCart /> {pending ? 'Menambahkan…' : 'Tambah ke keranjang'}
      </Button>
    </div>
  );
}
