# Ep 50 · Deploy Refused

**A backend refactor renames one field, and every "Add to cart" button is disabled.** The type check passes. The build passes. A Playwright journey (browse → add to cart → checkout) runs in CI before deploy, catches it, and the deploy job never starts.

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/deesha-tech/react-concepts-playground/tree/main/examples/50-deploy-refused?file=e2e/journey.spec.ts)

## Playwright and StackBlitz, plainly

**Playwright can't run inside StackBlitz**: it needs real browser binaries, which the in-browser environment can't start. In StackBlitz the example still runs the shop, and a small runner ([`src/runner.ts`](src/runner.ts)) mirrors the same journey inside the page so you can watch the gate pass and fail. It is a teaching stand-in, not Playwright.

The real gate runs on your machine or in CI:

```bash
git clone https://github.com/deesha-tech/react-concepts-playground.git
cd react-concepts-playground/examples/50-deploy-refused
npm install
npx playwright install chromium     # once: downloads the browser
npx playwright test                 # the good release: passes
npm run test:e2e:regression         # the regression switched on: fails, on purpose
```

## What you'll see

**Good release:** click **Run the CI gate**. The journey timeline walks the shop step by step, the E2E stage turns green, and the deploy runs.

**Ship the regression:** the product API now sends `available` instead of `inStock` ([`src/catalogue.ts`](src/catalogue.ts)). The page still reads `product.inStock`, gets `undefined`, and disables "Add to cart". TypeScript can't check a JSON response, so `tsc` and `vite build` both pass. Run the gate: it times out waiting for the button to be enabled, and the deploy is refused.

This is what a real local Playwright run printed for the regression (trimmed):

```text
✘ e2e/journey.spec.ts › a shopper can browse, add to cart and check out
  TimeoutError: locator.click: Timeout 4000ms exceeded.
    - locator resolved to <button disabled class="btn btn-primary btn-add">Add to cart</button>
    - element is not enabled
  > 23 |   await shop.getByRole('button', { name: 'Add to cart' }).click();
```

## The pieces

| File | What's in it |
|---|---|
| [`e2e/journey.spec.ts`](e2e/journey.spec.ts) | The journey, with role and label locators: `getByRole('button', { name: 'Add to cart' })` |
| [`playwright.config.ts`](playwright.config.ts) | Starts the app with Vite, short timeouts, a trace on failure; `REGRESSION=true` switches the bug on |
| [`.github/workflows/e2e.yml`](.github/workflows/e2e.yml) | **Reference only.** The e2e job runs `npx playwright test`; the deploy job has `needs: e2e` |
| [`src/catalogue.ts`](src/catalogue.ts) | The products, and the deliberate regression (a renamed field) |
| [`src/Shop.tsx`](src/Shop.tsx) | The storefront: home, product, cart, checkout, order confirmed |
| [`src/runner.ts`](src/runner.ts) | The in-page stand-in for the journey, for StackBlitz |

GitHub only runs workflows from a repository's **root** `.github/workflows` folder, so the workflow file here does nothing in this repo. Copy it to the root of your own app's repository.

## Your challenges

This example comes with three challenges (warm-up, core and stretch). Take them in the [learning portal](https://www.deeshatechacademy.com/learn?next=/learn/playground/react/50-deploy-refused&utm_source=github&utm_medium=challenges&utm_campaign=react-series&utm_content=50-deploy-refused): commit your solution to your own repository, get it reviewed, and climb the leaderboard.

## The interview answer

"Types and unit tests check pieces, not the journey, and they can't see a renamed field in an API response. Write a few Playwright tests for the critical journeys using role-based locators, run them in CI against the built app, and make deploy depend on them with needs: e2e, so a failed journey refuses the deploy. Keep the suite small and upload traces on failure."

---

📺 Watch the episode on our YouTube and Instagram · 🚀 Build a full production-ready React app, live: [React Application Development](https://www.deeshatechacademy.com/academy/courses/react-application-development?utm_source=github&utm_medium=readme&utm_campaign=react-series&utm_content=50-deploy-refused)
