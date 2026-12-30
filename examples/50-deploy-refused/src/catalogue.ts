import { hasRegression } from './release';

export interface Product { id: number; slug: string; title: string; price: number; inStock: boolean; blurb: string }

const PRODUCTS: Product[] = [
  { id: 1, slug: 'cotton-kurta', title: 'Cotton kurta, indigo', price: 1499, inStock: true, blurb: 'Hand-block printed, breathable cotton, regular fit.' },
  { id: 2, slug: 'assam-tea', title: 'Assam tea, 250 g', price: 349, inStock: true, blurb: 'Strong, malty, second-flush leaf from Upper Assam.' },
  { id: 3, slug: 'wireless-earbuds', title: 'Wireless earbuds', price: 2499, inStock: true, blurb: 'Twenty hours with the case, USB-C, splash resistant.' },
];

export const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

/**
 * What the product API returns.
 * THE REGRESSION: a backend refactor renamed `inStock` to `available`. Nothing else changed, the build
 * still passes, and the type checker can't see API responses. But the page reads `product.inStock`,
 * gets undefined, and disables "Add to cart" for every product.
 */
export function listProducts(): Product[] {
  if (!hasRegression()) return PRODUCTS;
  return PRODUCTS.map(({ inStock, ...rest }) => ({ ...rest, available: inStock }) as unknown as Product);
}
export const findProduct = (slug: string) => listProducts().find((p) => p.slug === slug);
