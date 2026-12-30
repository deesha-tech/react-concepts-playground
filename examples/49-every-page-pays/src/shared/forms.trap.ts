// TRAP: the shared forms module. Every page imports formatPrice from here...
// ...and this line at the top drags the whole validation library into every page's first load.
import { z } from 'zod';

export const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const formatPrice = (amount: number) => inr.format(amount);

// "Handy to keep all the form things together." Only the checkout uses it.
export const checkoutSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name'),
  email: z.email('Enter a valid email address'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number'),
  pincode: z.string().regex(/^[1-9]\d{5}$/, 'Enter a 6-digit PIN code'),
  address: z.string().trim().min(10, 'Enter your full address'),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;
