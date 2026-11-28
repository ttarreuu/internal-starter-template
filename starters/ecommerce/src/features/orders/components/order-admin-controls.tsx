'use client';

import { useActionState, useTransition } from 'react';
import { toast } from 'sonner';
import { FormField, FormMessage } from '@/components/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { OrderStatus } from '@/generated/prisma/enums';
import { markPaidAction, updateOrderStatusAction } from '../actions';
import { ORDER_STATUS_LABELS, ORDER_TRANSITIONS } from '../status';

export function OrderAdminControls({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const [pending, startTransition] = useTransition();
  const [state, action] = useActionState(updateOrderStatusAction.bind(null, orderId), null);
  // PAID is reached through "Konfirmasi pembayaran" (or the gateway webhook), not the status form.
  const next = ORDER_TRANSITIONS[status].filter((s) => s !== 'PAID');

  if (status !== 'PENDING_PAYMENT' && next.length === 0) {
    return <p className="text-sm text-muted-foreground">Tidak ada aksi untuk status ini.</p>;
  }

  return (
    <div className="grid gap-4">
      {status === 'PENDING_PAYMENT' && (
        <Button
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await markPaidAction(orderId);
              if (result?.ok) toast.success(result.message);
              else toast.error(result?.message ?? 'Gagal');
            })
          }
        >
          Konfirmasi pembayaran diterima
        </Button>
      )}

      {next.length > 0 && (
        <form action={action} className="grid gap-3">
          {next.includes('SHIPPED') && (
            <FormField name="trackingNumber" label="Nomor resi (wajib untuk Dikirim)" state={state}>
              <Input id="trackingNumber" name="trackingNumber" />
            </FormField>
          )}
          <div className="flex flex-wrap gap-2">
            {next.map((s) => (
              <SubmitButtonFor key={s} status={s} />
            ))}
          </div>
          <FormMessage state={state} />
        </form>
      )}
    </div>
  );
}

function SubmitButtonFor({ status }: { status: OrderStatus }) {
  // Each button submits its own status value.
  return status === 'CANCELLED' ? (
    <Button type="submit" name="status" value={status} variant="destructive">
      Batalkan pesanan
    </Button>
  ) : (
    <Button type="submit" name="status" value={status}>
      Tandai {ORDER_STATUS_LABELS[status].toLowerCase()}
    </Button>
  );
}
