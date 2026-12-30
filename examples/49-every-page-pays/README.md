# Ep 49 · The Chunk Every Page Downloads

**A validation library imported at the top of a shared module ends up in every page's first load**, even though only the checkout form uses it. This example moves it behind a dynamic `import()` on the form route and adds a bundle-size budget check that fails the build when the first load grows.

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/deesha-tech/react-concepts-playground/tree/main/examples/49-every-page-pays?file=src/pages/Checkout.tsx)

## The real numbers

Measured with `npm run measure` (Vite 7.3.7, zod 4.6.7, React 19.3.0, React Router 8.3.1). kB = 1,000 bytes, the way Vite reports them. The first load includes React, React Router and the playground's own shell, which is why the baseline is not small.

| Build | First-load JS (minified) | First-load JS (gzip) | Checkout-only chunk |
|---|---|---|---|
| **Trap** (`npm run build:trap`) | 437.74 kB | 136.72 kB | none: zod is already loaded |
| **Pattern** (`npm run build`) | 357.79 kB | 113.72 kB | 80.8 kB (gzip 23.48 kB), only on `/checkout` |
| Difference | **−79.95 kB** | **−23.0 kB** | |

The budget is **120 kB gzip** of first-load JavaScript. The Pattern passes; the Trap fails:

```text
$ node scripts/check-budget.mjs dist-trap
First-load JavaScript (dist-trap):
  assets/index-….js                      437.74 kB   gzip  136.72 kB
✗ Budget exceeded: 136.72 kB gzip > 120 kB. Something heavy joined the first load.
```

Your numbers can differ by a few bytes between builds (gzip and file hashes), and by more if you change versions. Re-run `npm run measure` to refresh [`src/measured.ts`](src/measured.ts), which the demo page shows.

## What you'll see

The **Trap** ([`src/shared/forms.trap.ts`](src/shared/forms.trap.ts)) keeps the checkout schema next to `formatPrice` "to keep the form things together", and imports `zod` at the top. Every page imports `formatPrice`, and a bundler can't split a module, so `zod` joins the first chunk. Tree-shaking doesn't help: the schema *is* used, just not on the home page.

The **Pattern** keeps the shared module small ([`src/shared/forms.ts`](src/shared/forms.ts)). The checkout page ([`src/pages/Checkout.tsx`](src/pages/Checkout.tsx)) loads its schema with `import('../checkout/schema')`, so Vite emits it as a separate chunk. The download starts on the first focus of a form field, so submitting doesn't wait.

The **Budget** ([`scripts/check-budget.mjs`](scripts/check-budget.mjs)) reads `dist/.vite/manifest.json`, follows the entry chunk's static imports, adds up their gzipped size, lists the `import()` chunks separately, and exits with code 1 above the budget. `npm run build` runs it, so in CI a pull request that drags a heavy import back fails the build.

Both versions are the same code base. An alias in [`vite.config.ts`](vite.config.ts) picks the Trap or Pattern files by Vite mode.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Runs the **Pattern** (what StackBlitz starts) |
| `npm run dev:trap` | Runs the **Trap** |
| `npm run build` | Type-checks, builds the Pattern to `dist/`, then runs the budget check |
| `npm run build:trap` | Builds the Trap to `dist-trap/` |
| `node scripts/check-budget.mjs dist-trap` | The budget check on the Trap: fails |
| `npm run measure` | Builds both, measures both, writes `src/measured.ts` |

## How to play

1. Read the size bars at the top of the demo.
2. In the shop, open a product, then **Checkout**, and focus a field: the timeline shows the zod chunk loading only now.
3. In the StackBlitz terminal, run `npm run build:trap` and `node scripts/check-budget.mjs dist-trap`.

## Your challenges

This example comes with three challenges (warm-up, core and stretch). Take them in the [learning portal](https://www.deeshatechacademy.com/learn?next=/learn/playground/react/49-every-page-pays&utm_source=github&utm_medium=challenges&utm_campaign=react-series&utm_content=49-every-page-pays): commit your solution to your own repository, get it reviewed, and climb the leaderboard.

## The interview answer

"Measure the production build to see what's in the entry chunk. A heavy library imported at the top of a shared module lands on every page, because a module can't be split. Move it behind a dynamic import() on the route that needs it, start loading it early, and add a CI budget check that reads the build manifest and fails when first-load JavaScript grows past the limit."

---

📺 Watch the episode on our YouTube and Instagram · 🚀 Build a full production-ready React app, live: [React Application Development](https://www.deeshatechacademy.com/academy/courses/react-application-development?utm_source=github&utm_medium=readme&utm_campaign=react-series&utm_content=49-every-page-pays)
