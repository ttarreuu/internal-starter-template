/**
 * Store settings. First file to edit for a new customer.
 * Not secrets, so they live in code (reviewed, versioned) rather than env.
 */
import type { SiteConfig } from '@webscale/core/seo';
import type { BankAccount } from '@webscale/modules/payment';

export const store = {
  name: 'Toko Nusantara',
  description: 'Produk lokal pilihan, dikirim ke seluruh Indonesia.',
  locale: 'id-ID',
  currency: 'IDR',
  contact: { email: 'halo@example.co.id', whatsapp: '6281234567890' },
  shipping: {
    /** Flat rate in rupiah. Replace with a courier rate API (RajaOngkir, Biteship) when needed. */
    flatRate: 20_000,
    /** Free shipping from this subtotal. null = never. */
    freeAbove: 500_000 as number | null,
  },
  /** Maximum quantity per product per order. */
  maxQuantityPerItem: 20,
  bankAccounts: [
    { bank: 'BCA', accountNumber: '1234567890', accountName: 'PT Toko Nusantara' },
  ] satisfies BankAccount[],
  /** Unpaid manual-transfer orders are shown as expired after this many hours. */
  paymentExpiryHours: 24,
};

export function siteConfig(): SiteConfig {
  return {
    name: store.name,
    url: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
    description: store.description,
    locale: store.locale,
  };
}
