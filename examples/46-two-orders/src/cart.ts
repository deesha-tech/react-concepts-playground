export const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export const CART = [
  { title: 'Cotton kurta, indigo', qty: 1, price: 1499 },
  { title: 'Assam tea, 250 g', qty: 2, price: 349 },
];
export const TOTAL = CART.reduce((sum, l) => sum + l.qty * l.price, 0);
export const SUMMARY = CART.map((l) => `${l.qty} × ${l.title}`).join(', ');
