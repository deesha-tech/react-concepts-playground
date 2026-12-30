// The catalogue. Each product has a price PER STORE, set by the business (not converted on the fly).
// These prices are demo data, only here to show the formatting.
import { fakeFetch } from './shell/timeline';
import type { StoreCode } from './stores';

export interface Product { id: number; title: string; prices: Record<StoreCode, number> }

export const PRODUCTS: Product[] = [
  { id: 1, title: 'Cotton kurta, indigo', prices: { in: 1499, uk: 14.99, de: 14.99 } },
  { id: 2, title: 'Assam tea, 250 g', prices: { in: 349, uk: 6.5, de: 6.9 } },
  { id: 3, title: 'Wireless earbuds', prices: { in: 2499, uk: 24.99, de: 27.99 } },
  { id: 4, title: 'Handwoven silk saree', prices: { in: 124999, uk: 1249, de: 1399 } },
];

/** GET /api/stores/:store/products: each store returns the same products with its own prices. */
export function getProducts(store: StoreCode | 'any'): Promise<Product[]> {
  return fakeFetch(`GET /api/stores/${store}/products`, 350, () => PRODUCTS);
}
