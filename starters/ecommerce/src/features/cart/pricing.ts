/** Pure price math. The server always recomputes totals from current DB prices. Never trust the client. */

export interface ShippingRule {
  flatRate: number;
  freeAbove: number | null;
}

export interface Totals {
  itemCount: number;
  subtotal: number;
  shippingCost: number;
  total: number;
}

export function computeTotals(
  lines: { unitPrice: number; quantity: number }[],
  shipping: ShippingRule,
): Totals {
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);
  const free = itemCount === 0 || (shipping.freeAbove !== null && subtotal >= shipping.freeAbove);
  const shippingCost = free ? 0 : shipping.flatRate;
  return { itemCount, subtotal, shippingCost, total: subtotal + shippingCost };
}

/** Amount left until free shipping, or null when not applicable. */
export function remainingForFreeShipping(subtotal: number, shipping: ShippingRule): number | null {
  if (shipping.freeAbove === null || subtotal >= shipping.freeAbove) return null;
  return shipping.freeAbove - subtotal;
}
