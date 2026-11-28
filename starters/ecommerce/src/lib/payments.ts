/**
 * Enabled payment providers. Add a gateway: implement PaymentProvider
 * (see modules/payment/README.md), then add it to the list below.
 */
import { formatMoney } from '@webscale/core/utils';
import { createPaymentRegistry, manualTransferProvider } from '@webscale/modules/payment';
import { store } from '@/lib/store';

export const payments = createPaymentRegistry([
  manualTransferProvider({
    accounts: store.bankAccounts,
    expiresInHours: store.paymentExpiryHours,
    formatAmount: (amount, currency) => formatMoney(amount, currency, store.locale),
  }),
]);
