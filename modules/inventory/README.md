# inventory

**Purpose:** shared stock checks and the contract for external stock systems.

**Dependencies:** `@webscale/core`.

**Public API**

| Export | Notes |
|---|---|
| `mergeLines(lines)` | combine duplicate product lines, drop qty ≤ 0 |
| `findShortages(lines, available)` | `{ productId, requested, available }[]` |
| `assertInStock(lines, available)` | throws CONFLICT, `details: { [productId]: ['Stok tersisa N'] }` |
| `InventoryProvider` | `getAvailable`, `reserve(reference, lines)`, `release(reference)` for ERP/POS/WMS integration |

**Local stock (default):** the e-commerce starter keeps `Product.stock` and decrements it atomically inside the order transaction (`updateMany … where stock >= qty`). `assertInStock` is the friendly pre-check; the atomic update is the guarantee.

**External system:** implement `InventoryProvider` in the app, call `reserve` after `createOrder` and `release` on cancel (`starters/ecommerce/src/features/orders/service.ts`), and sync `getAvailable` into `Product.stock` on a schedule if product pages should show it.

**Testing:** `inventory.test.ts`.
