/**
 * Inventory helpers and the contract for external stock systems.
 * Local stock (a `stock` column) is decremented atomically by the shop's order transaction;
 * this module provides the shared checks and the interface for syncing with an ERP/POS/WMS.
 */
import { AppError } from '@webscale/core/errors';

export interface StockLine {
  productId: string;
  quantity: number;
}

export interface Shortage {
  productId: string;
  requested: number;
  available: number;
}

/** Combines duplicate product lines and drops non-positive quantities. */
export function mergeLines(lines: StockLine[]): StockLine[] {
  const totals = new Map<string, number>();
  for (const { productId, quantity } of lines) {
    if (quantity > 0) totals.set(productId, (totals.get(productId) ?? 0) + quantity);
  }
  return [...totals].map(([productId, quantity]) => ({ productId, quantity }));
}

export function findShortages(lines: StockLine[], available: Map<string, number>): Shortage[] {
  return mergeLines(lines)
    .map((line) => ({
      productId: line.productId,
      requested: line.quantity,
      available: available.get(line.productId) ?? 0,
    }))
    .filter((s) => s.requested > s.available);
}

/** Throws CONFLICT with per-product details: { [productId]: ['Stok tersisa N'] }. */
export function assertInStock(lines: StockLine[], available: Map<string, number>): void {
  const shortages = findShortages(lines, available);
  if (shortages.length === 0) return;
  throw new AppError('CONFLICT', 'Stok tidak mencukupi', {
    details: Object.fromEntries(
      shortages.map((s) => [s.productId, [`Stok tersisa ${Math.max(0, s.available)}`]]),
    ),
  });
}

/**
 * Implement to integrate an external stock system (Accurate, Jurnal, a POS, a 3PL warehouse).
 * Call `reserve` after the order is created and `release` when it's cancelled;
 * `getAvailable` can feed product pages or a periodic sync job.
 */
export interface InventoryProvider {
  getAvailable(productIds: string[]): Promise<Map<string, number>>;
  reserve(reference: string, lines: StockLine[]): Promise<void>;
  release(reference: string): Promise<void>;
}
