import { timeline } from '../shell/timeline';
import { CheckoutForm, toFieldErrors } from './CheckoutForm';

// PATTERN: the form route loads its validation with import(). The bundler makes it a separate chunk,
// so the home and product pages never download it.
let schemaPromise: Promise<typeof import('../checkout/schema')> | null = null;

function loadSchema() {
  if (!schemaPromise) {
    const id = timeline.start('import("../checkout/schema") · zod chunk');
    schemaPromise = import('../checkout/schema').then(
      (m) => { timeline.finish(id, 'done'); return m; },
      (e: unknown) => { timeline.finish(id, 'error'); schemaPromise = null; throw e; },
    );
  }
  return schemaPromise;
}

export function Checkout() {
  const validate = async (data: Record<string, string>) => {
    const { checkoutSchema } = await loadSchema();          // cached after the first time
    const r = checkoutSchema.safeParse(data);
    return r.success ? null : toFieldErrors(r.error.issues);
  };
  // Start the download as soon as the shopper focuses a field, so submit doesn't wait for it.
  return <CheckoutForm validate={validate} onFirstFocus={() => void loadSchema()} />;
}
