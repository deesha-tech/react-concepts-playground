// Builds both versions, measures them with check-budget.mjs, and writes src/measured.ts,
// which the demo page shows. Run it after changing dependencies: npm run measure
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import { BUDGET_KB, measure } from './check-budget.mjs';

execSync('npx vite build', { stdio: 'inherit' });
execSync('npx vite build --mode trap', { stdio: 'inherit' });
const pattern = measure('dist');
const trap = measure('dist-trap');
const out = {
  budgetKb: BUDGET_KB,
  trap: { raw: trap.firstLoad.raw, gzip: trap.firstLoad.gzip },
  pattern: { raw: pattern.firstLoad.raw, gzip: pattern.firstLoad.gzip },
  lazySchema: pattern.lazy[0] ? { raw: pattern.lazy[0].raw, gzip: pattern.lazy[0].gzip } : null,
  measuredWith: 'vite 7.3.7 · zod 4.6.7 · react 19.3.0 · react-router 8.3.1',
};
fs.writeFileSync('src/measured.ts', `// Written by scripts/measure.mjs (npm run measure). Sizes in kB: raw minified, and gzip.\nexport const MEASURED = ${JSON.stringify(out, null, 2)} as const;\n`);
console.log(JSON.stringify(out, null, 2));
