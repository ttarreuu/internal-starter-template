'use client';

import { useActionState } from 'react';
import { FormField, FormMessage, SubmitButton } from '@/components/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { placeOrderAction } from '../actions';

export interface CheckoutDefaults {
  customerName?: string;
  email?: string;
  phone?: string;
}

export function CheckoutForm({
  defaults,
  providers,
}: {
  defaults: CheckoutDefaults;
  providers: { name: string; label: string }[];
}) {
  const [state, action] = useActionState(placeOrderAction, null);

  return (
    <form action={action} className="grid gap-5">
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 font-semibold">Kontak</legend>
        <div className="sm:col-span-2">
          <FormField name="customerName" label="Nama penerima" state={state}>
            <Input
              id="customerName"
              name="customerName"
              autoComplete="name"
              defaultValue={defaults.customerName}
              required
            />
          </FormField>
        </div>
        <FormField name="email" label="Email" state={state}>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={defaults.email}
            required
          />
        </FormField>
        <FormField name="phone" label="No. WhatsApp" state={state}>
          <Input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="08xx"
            defaultValue={defaults.phone}
            required
          />
        </FormField>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 font-semibold">Alamat pengiriman</legend>
        <div className="sm:col-span-2">
          <FormField name="address" label="Alamat lengkap" state={state}>
            <Textarea id="address" name="address" rows={2} autoComplete="street-address" required />
          </FormField>
        </div>
        <FormField name="city" label="Kota/Kabupaten" state={state}>
          <Input id="city" name="city" autoComplete="address-level2" required />
        </FormField>
        <FormField name="province" label="Provinsi" state={state}>
          <Input id="province" name="province" autoComplete="address-level1" required />
        </FormField>
        <FormField name="postalCode" label="Kode pos" state={state}>
          <Input
            id="postalCode"
            name="postalCode"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            required
          />
        </FormField>
        <FormField name="notes" label="Catatan (opsional)" state={state}>
          <Input id="notes" name="notes" />
        </FormField>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-semibold">Pembayaran</legend>
        <div className="grid gap-2">
          {providers.map((p, i) => (
            <label
              key={p.name}
              className="flex cursor-pointer items-center gap-3 rounded-md border p-3 has-checked:border-primary"
            >
              <input type="radio" name="paymentProvider" value={p.name} defaultChecked={i === 0} />
              {p.label}
            </label>
          ))}
        </div>
      </fieldset>

      <FormMessage state={state} />
      {state && !state.ok && state.fieldErrors && (
        <p role="alert" className="text-sm text-destructive">
          {state.message === 'Invalid input'
            ? 'Periksa kembali data yang ditandai.'
            : state.message}
        </p>
      )}
      <SubmitButton className="w-full">Buat pesanan</SubmitButton>
    </form>
  );
}
