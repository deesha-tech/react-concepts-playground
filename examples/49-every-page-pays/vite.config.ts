import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Two builds of the same shop:
//   npm run build        the Pattern: @forms has no validation library; the checkout loads it with import()
//   npm run build:trap   the Trap: @forms imports zod at the top, so every page's first load carries it
// `manifest: true` writes dist/.vite/manifest.json, which scripts/check-budget.mjs reads.
export default defineConfig(({ mode }) => {
  const trap = mode === 'trap';
  const file = (p: string) => fileURLToPath(new URL(p, import.meta.url));
  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@forms': file(trap ? './src/shared/forms.trap.ts' : './src/shared/forms.ts'),
        '@checkout': file(trap ? './src/pages/Checkout.trap.tsx' : './src/pages/Checkout.tsx'),
      },
    },
    define: { __VARIANT__: JSON.stringify(trap ? 'trap' : 'pattern') },
    build: { manifest: true, outDir: trap ? 'dist-trap' : 'dist' },
  };
});
