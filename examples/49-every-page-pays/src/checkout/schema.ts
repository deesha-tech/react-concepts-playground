// The checkout's validation. Only src/pages/Checkout.tsx imports this, and only with import(),
// so zod becomes its own chunk that downloads when someone reaches the form.
import { z } from 'zod';

export const checkoutSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name'),
  email: z.email('Enter a valid email address'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number'),
  pincode: z.string().regex(/^[1-9]\d{5}$/, 'Enter a 6-digit PIN code'),
  address: z.string().trim().min(10, 'Enter your full address'),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;
