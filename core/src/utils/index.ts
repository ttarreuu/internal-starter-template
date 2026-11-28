/** Small, dependency-free helpers used across starters. Add here only if 2+ starters need it. */

/** "Kopi Susu Gula Aren!" → "kopi-susu-gula-aren" */
export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Fraction digits used for "minor units". ISO 4217 / ICU give IDR 2 decimals,
 * but rupiah is used without decimals in practice (and by Midtrans/Xendit),
 * so we store IDR as whole rupiah.
 */
const MINOR_UNIT_OVERRIDES: Record<string, number> = { IDR: 0 };

export function currencyDigits(currency: string): number {
  return (
    MINOR_UNIT_OVERRIDES[currency] ??
    new Intl.NumberFormat('en-US', { style: 'currency', currency }).resolvedOptions()
      .maximumFractionDigits ??
    2
  );
}

/**
 * Formats money stored in minor units.
 * formatMoney(15000) → "Rp 15.000"; formatMoney(1999, 'USD', 'en-US') → "$19.99".
 */
export function formatMoney(amountMinor: number, currency = 'IDR', locale = 'id-ID'): string {
  const digits = currencyDigits(currency);
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amountMinor / 10 ** digits);
}

/** Converts minor units to a major-unit decimal string, e.g. for payment providers / JSON-LD. */
export function minorToMajor(amountMinor: number, currency = 'IDR'): string {
  const digits = currencyDigits(currency);
  return (amountMinor / 10 ** digits).toFixed(digits);
}

export function formatDate(
  date: Date | string,
  locale = 'id-ID',
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },
): string {
  return new Intl.DateTimeFormat(locale, options).format(new Date(date));
}

// ---------- Pagination ----------

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** For ORMs: { skip, take } from page/pageSize. */
export function toSkipTake({ page, pageSize }: PaginationParams) {
  return { skip: (page - 1) * pageSize, take: pageSize };
}

export function paginated<T>(items: T[], total: number, params: PaginationParams): Paginated<T> {
  return {
    items,
    total,
    page: params.page,
    pageSize: params.pageSize,
    totalPages: Math.max(1, Math.ceil(total / params.pageSize)),
  };
}

/** Exhaustiveness check for switch statements over union types. */
export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}
