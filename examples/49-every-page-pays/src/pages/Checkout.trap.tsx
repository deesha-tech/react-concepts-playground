import { timeline } from '../shell/timeline';
import { checkoutSchema } from '../shared/forms.trap';     // already in the first load, on every page
import { CheckoutForm, toFieldErrors } from './CheckoutForm';

// TRAP: a static import. zod was downloaded with the home page, whether or not anyone checks out.
export function Checkout() {
  const validate = async (data: Record<string, string>) => {
    timeline.mark('validate: zod was already loaded with the first page');
    const r = checkoutSchema.safeParse(data);
    return r.success ? null : toFieldErrors(r.error.issues);
  };
  return <CheckoutForm validate={validate} />;
}
