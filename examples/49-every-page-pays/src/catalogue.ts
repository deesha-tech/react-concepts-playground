export interface Product { id: number; title: string; price: number; blurb: string }

export const PRODUCTS: Product[] = [
  { id: 1, title: 'Cotton kurta, indigo', price: 1499, blurb: 'Hand-block printed, breathable cotton, regular fit.' },
  { id: 2, title: 'Assam tea, 250 g', price: 349, blurb: 'Strong, malty, second-flush leaf from Upper Assam.' },
  { id: 3, title: 'Wireless earbuds', price: 2499, blurb: 'Twenty hours with the case, USB-C, splash resistant.' },
];
export const findProduct = (id: number) => PRODUCTS.find((p) => p.id === id);
