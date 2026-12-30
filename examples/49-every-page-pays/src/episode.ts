import type { Episode } from './shell/types';

export const EPISODE: Episode = {
  n: 49,
  slug: '49-every-page-pays',
  title: 'The Chunk Every Page Downloads',
  layout: 'drawer',
  pattern: 'Lazy-load heavy code, enforce a budget',
  type: 'React Pattern',
  summary: 'A validation library imported at the top of a shared module ends up in every page\'s first load, even though only the checkout form uses it. Move it behind a dynamic import() on the form route, so the bundler splits it into its own chunk, and add a bundle-size budget check that fails the build when the first load grows past the limit. The sizes shown are measured from real builds of this example.',
  concepts: ['Dynamic import()', 'Code splitting', 'Vite build manifest', 'Bundle budgets', 'CI checks'],
  steps: [
    'Read the size bars: the same shop built two ways, measured with npm run measure. The Trap carries zod on every page.',
    'In the shop, open a product, then Checkout, and focus a field. In the Pattern build the timeline shows the zod chunk loading only now.',
    'Switch the explainer to "Budget": npm run build runs a script that reads the Vite manifest and fails above the budget. Try npm run build:trap, then node scripts/check-budget.mjs dist-trap in the terminal.',
  ],
  challenges: [
    { level: 'Warm-up', text: 'Run npm run build:trap and node scripts/check-budget.mjs dist-trap in the StackBlitz terminal. Which chunk grew, and by how much?' },
    { level: 'Core', text: 'Make the whole /checkout route lazy with React Router\'s lazy route property instead of importing only the schema. Measure again: what moved out of the first load?' },
    { level: 'Stretch', text: 'Extend check-budget.mjs with a per-route budget: list each dynamic chunk with its own limit, and fail if any one of them grows past it.' },
  ],
  tour: [
    { target: '.sizes', title: 'Same shop, two builds', text: 'Measured from real builds of this example. The Trap ships the validation library to every page.' },
    { target: '.shop-nav', title: 'Walk the shop', text: 'Home and product pages don\'t validate anything. Open Checkout.' },
    { target: '.nav-checkout', title: 'Go to checkout', text: 'The form is the only place that needs zod.', action: 'click', after: 400 },
    { target: '.form', title: 'Focus a field', text: 'In the Pattern build, the first focus starts import() and the zod chunk downloads now, not on the home page. Watch the timeline.' },
    { target: '.seg button:nth-of-type(3)', title: 'Keep it fixed', text: 'A budget check makes sure nobody drags it back.', action: 'click', after: 400 },
    { target: '.demo-card[data-code]', title: 'Fail the build', text: 'npm run build reads Vite\'s manifest, adds up the first-load JavaScript and exits with an error above the budget.' },
    { target: '.pg-drawer-pill', title: 'Your turn', text: 'Three challenges wait behind this button: your own repository, a trainer review, points and a leaderboard.' },
    { target: '.pg-iv-teaser', title: 'Ready for the interview', text: 'How to explain code splitting and bundle budgets in an interview.' },
  ],
  challenge: 'Make the /checkout route lazy with React Router\'s lazy property, and measure what leaves the first load.',
  interview: {
    question: 'Your home page ships a validation library only the checkout uses. How do you find it, fix it, and stop it coming back?',
    answer: [
      "First I'd find it with data, not guesses: build for production and look at what's in the entry chunk, with a bundle visualiser or by reading Vite's build manifest. The usual cause is a shared module: something every page imports, like a forms or utils file, that also imports a heavy library at the top. The bundler can't split a module, so everything it imports comes along on the first load, even if only one route uses that part.",
      "The fix is to move the heavy part behind a dynamic import(). Here the checkout schema moves to its own file, and the checkout page loads it with await import('../checkout/schema'). The bundler turns that into a separate chunk that downloads only when someone reaches the form. To hide the delay I start the import early, on the first focus of a field or when the route loads, so submitting doesn't wait.",
      "In a router you can go further and make the whole route lazy, so its component and everything it imports load on navigation.",
      "To stop it coming back, I add a budget to CI. A small script reads the build manifest, adds up the gzipped size of the entry chunk and its static imports, and exits with an error above the limit. It runs on every build, so a pull request that pulls a heavy import into the first load fails before it's merged, and the conversation happens in review instead of after users notice.",
    ],
    short: "Measure the production build to see what's in the entry chunk. A heavy library imported at the top of a shared module lands on every page, because a module can't be split. Move it behind a dynamic import() on the route that needs it, start loading it early, and add a CI budget check that reads the build manifest and fails when first-load JavaScript grows past the limit.",
    followUps: [
      { q: 'Why does gzip size matter more than raw size?', a: "Gzip (or Brotli) is roughly what goes over the network, so it drives download time. Raw minified size still matters for parse and execution time on slow phones, so it's worth watching both." },
      { q: 'Isn\'t tree-shaking supposed to remove unused code?', a: "Tree-shaking removes unused exports, but here the schema is used, just not on the home page. Tree-shaking works per build, not per page. Deciding what loads when is code splitting's job." },
      { q: 'How do you choose the budget number?', a: "Start from today's measured size plus a small margin, so real growth trips it. When a change legitimately needs more, raising the number becomes an explicit, reviewed decision." },
    ],
  },
  videoUrl: '',
};
