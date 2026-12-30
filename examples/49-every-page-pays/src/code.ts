// The key lines shown under the demo. Lines starting with "!" are highlighted.
export const TRAP_CODE = `
// src/shared/forms.ts: every page imports formatPrice from here
!import { z } from 'zod';                       // ...so zod joins EVERY page's first load

export const formatPrice = (n) => inr.format(n);
export const checkoutSchema = z.object({ … });  // only the checkout uses this

// src/pages/Checkout.tsx
import { checkoutSchema } from '../shared/forms';
`;

export const PATTERN_CODE = `
// src/shared/forms.ts: small helpers only, no validation library
export const formatPrice = (n) => inr.format(n);

// src/pages/Checkout.tsx: load the schema when it's needed
!const loadSchema = () => import('../checkout/schema');  // its own chunk

async function validate(data) {
!  const { checkoutSchema } = await loadSchema();
  return checkoutSchema.safeParse(data);
}
<CheckoutForm onFirstFocus={loadSchema} />  // start early, submit doesn't wait
`;

export const BUDGET_CODE = `
// npm run build  →  tsc -b && vite build && node scripts/check-budget.mjs dist
const manifest = JSON.parse(readFileSync('dist/.vite/manifest.json'));
!const first = closure(entry);                 // entry + its STATIC imports
!const gzip = sum(first.map((c) => gzipSync(read(c.file)).length));
if (gzip > BUDGET_KB) {
!  console.error('Budget exceeded');
!  process.exit(1);                            // CI fails, the merge waits
}
`;
