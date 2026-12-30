import type { Episode } from './shell/types';

export const EPISODE: Episode = {
  n: 50,
  slug: '50-deploy-refused',
  title: 'Deploy Refused',
  layout: 'drawer',
  pattern: 'An end-to-end journey as a CI gate',
  type: 'React Pattern',
  summary: 'A backend refactor renames one field and every "Add to cart" button is disabled. The type check passes and the build passes. A Playwright journey (browse, add to cart, check out) runs in CI before deploy, catches it, and the deploy job never starts. Playwright can\'t run inside StackBlitz, so the demo mirrors the journey in the page; run the real gate locally with npx playwright test.',
  concepts: ['Playwright', 'End-to-end tests', 'Role-based locators', 'GitHub Actions needs:', 'Release gates'],
  steps: [
    'Click "Run the CI gate" with the good release. The journey timeline walks the shop step by step, and the pipeline deploys.',
    'Click "Ship the regression", open a product: "Add to cart" is disabled. Run the gate again: it times out on that button, and the deploy is refused.',
    'Read the test, the workflow and the regression with the buttons under the shop. Locally, run npx playwright test, then npm run test:e2e:regression.',
  ],
  challenges: [
    { level: 'Warm-up', text: 'Run npx playwright install chromium and npx playwright test locally, then npm run test:e2e:regression. Read the failure message: which line of the test fails, and what does Playwright say about the button?' },
    { level: 'Core', text: 'Add a second regression of your own (the cart count stops updating, or the Place order button submits nothing) and a test step that catches it.' },
    { level: 'Stretch', text: 'Make the test fail with a clearer message by checking the button state first with expect(button).toBeEnabled(), and upload the Playwright trace as a CI artifact. Open the trace with npx playwright show-trace.' },
  ],
  tour: [
    { target: '.btn-gate', title: 'Run the gate', text: 'This journey is what CI runs before every deploy: browse, add to cart, check out.', action: 'click', after: 3600 },
    { target: '.pipeline', title: 'Green means deploy', text: 'Every step passed, so the deploy job ran.' },
    { target: '.seg button:nth-of-type(2)', title: 'Ship a regression', text: 'A backend refactor renamed one field. The build still passes.', action: 'click', after: 400 },
    { target: '.btn-gate', title: 'Run it again', text: 'Same journey, new release.', action: 'click', after: 4200 },
    { target: '.gate-msg', title: 'Deploy refused', text: 'The journey timed out waiting for "Add to cart" to be enabled. Users never saw the broken release.' },
    { target: '.demo-card[data-code]', title: 'A field nobody typed', text: 'TypeScript can\'t check a JSON response, so tsc and vite build both pass. Only a test that clicks the button notices.' },
    { target: '.gate-note', title: 'The real thing', text: 'Playwright can\'t run inside StackBlitz. Run npx playwright test on your machine or in CI.' },
    { target: '.pg-drawer-pill', title: 'Your turn', text: 'Three challenges wait behind this button: your own repository, a trainer review, points and a leaderboard.' },
    { target: '.pg-iv-teaser', title: 'Ready for the interview', text: 'How to explain end-to-end tests as a release gate.' },
  ],
  challenge: 'Add a second regression of your own and a test step that catches it.',
  interview: {
    question: 'Unit tests and the type check all pass, but a release still breaks checkout. How do you stop that from reaching users?',
    answer: [
      "Unit tests and types check pieces in isolation. They can't see that the API now sends available instead of inStock, because a JSON response isn't typed at runtime, so the build is green and the page is broken. What catches that is a test of the whole journey, in a real browser, against the real app.",
      "I'd write a small number of Playwright tests for the journeys that make money or lose trust: browse, add to cart, check out, sign in. They use role and label locators, getByRole('button', { name: 'Add to cart' }), so they find things the way a user does, and they survive CSS refactors. Playwright waits for each element to be visible and enabled, so a disabled button fails with a clear timeout instead of a flaky one.",
      "Then I make the journey a gate. In GitHub Actions the e2e job runs npx playwright test, and the deploy job has needs: e2e, so a failed journey means the deploy never starts. Branch protection can require the same check before a pull request merges. On failure it uploads the trace, so whoever broke it can see exactly what the browser saw.",
      "I keep the suite small and fast, a handful of critical journeys rather than hundreds of end-to-end tests, and push detail down to unit and component tests. And for this particular bug, I'd also validate API responses at the boundary, for example with a schema, so a renamed field fails loudly in one place.",
    ],
    short: "Types and unit tests check pieces, not the journey, and they can't see a renamed field in an API response. Write a few Playwright tests for the critical journeys using role-based locators, run them in CI against the built app, and make deploy depend on them with needs: e2e, so a failed journey refuses the deploy. Keep the suite small and upload traces on failure.",
    followUps: [
      { q: 'Why role-based locators instead of CSS selectors or test IDs?', a: "They match how users and assistive technology find things, so a test also checks that the button is a real, named button. They survive class-name and layout changes. Test IDs are a fine fallback for things without a good accessible name, like a container to scope a search." },
      { q: 'How do you keep end-to-end tests from being flaky?', a: "Use Playwright's auto-waiting and web-first assertions instead of fixed sleeps, isolate test data so tests don't share a cart or an account, mock third-party services you don't control, and retry once in CI while you fix the root cause the trace shows." },
      { q: 'Should they run against production?', a: "The gate runs before deploy, against a build or a preview environment. A separate, smaller set of smoke tests can run against production after deploy, as monitoring." },
    ],
  },
  videoUrl: '',
};
