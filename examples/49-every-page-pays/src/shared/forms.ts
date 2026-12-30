// PATTERN: the shared forms module keeps only small helpers every page needs.
// No validation library here: the checkout loads it on demand from ../checkout/schema.
export const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const formatPrice = (amount: number) => inr.format(amount);
