import type { Episode } from './shell/types';

export const EPISODE: Episode = {
  n: 45,
  slug: '45-five-searches',
  title: 'Five Searches for One Word',
  layout: 'drawer',
  pattern: 'Debounce, cancel, keep it in the URL',
  type: 'React Pattern',
  summary: 'Type "kurta" into a shop search and it fires five requests, one per letter. The slow answer for "k" arrives last and overwrites the right results. Then debounce the input, cancel stale requests with AbortController, and keep the query, the filter and the page in the URL, so a refresh or a shared link shows the same results.',
  concepts: ['Debounce', 'AbortController', 'useSearchParams', 'URL as state', 'Pagination'],
  steps: [
    'Keep "Trap" selected and click "Type “kurta” for me". The timeline shows five requests; the one for "k" lands last and is marked stale.',
    'Switch to "Pattern" and type again. One request starts after you pause, and the URL shows ?q=kurta.',
    'Pick a category and go to page 2: both go into the URL. Refresh the preview or press Back, and the search is still there.',
  ],
  challenges: [
    { level: 'Warm-up', text: 'Change the debounce from 350 ms to 1000 ms and type "kurta" quickly, then slowly. What does the user feel, and what number would you pick for a real shop?' },
    { level: 'Core', text: 'Fix the Trap version without debouncing: return a cleanup from its effect that ignores (or aborts) the old request. Do all five requests still run?' },
    { level: 'Stretch', text: 'Add a sort option (price low to high, high to low) that lives in the URL as ?sort=, survives a refresh and resets to page 1 when it changes.' },
  ],
  tour: [
    { target: '.btn-type', title: 'Type a word', text: 'This is the classic search: one request per keystroke. Let the button type "kurta".', action: 'click', after: 2600 },
    { target: "section[aria-label='Network and render timeline']", title: 'Five requests, wrong answer', text: 'Shorter queries are slower. The answer for "k" arrives last, is marked stale, and overwrites the results for "kurta".' },
    { target: '.url-bar', title: 'Nowhere to come back to', text: 'The search only lives in component state. Refresh or share the link and it is gone.' },
    { target: '.seg button:nth-of-type(2)', title: 'Now the pattern', text: 'Debounced input, cancelled requests, and the search in the URL.', action: 'click', after: 600 },
    { target: '.btn-type', title: 'Type it again', text: 'Watch the timeline: one request, after the typing pauses.', action: 'click', after: 1800 },
    { target: '.url-bar', title: 'The URL is the state', text: 'q, the category and the page are in the URL. Refresh, share it or press Back.' },
    { target: '.pager', title: 'Pages too', text: 'Seven kurtas, three a page. Next and Previous only change ?page=, and the URL drives the request.' },
    { target: '.pg-drawer-pill', title: 'Your turn', text: 'Three challenges wait behind this button: your own repository, a trainer review, points and a leaderboard.' },
    { target: '.pg-iv-teaser', title: 'Ready for the interview', text: 'How to explain debounce, cancellation and URL state in an interview.' },
  ],
  challenge: 'Fix the Trap version without debouncing: return a cleanup from its effect that aborts the old request.',
  interview: {
    question: 'A search box fires a request on every keystroke and sometimes shows results for an older query. How would you fix it?',
    answer: [
      "There are two separate problems. One is volume: typing \"kurta\" sends five requests, and four of them are wasted. The other is correctness: responses don't arrive in the order you sent them, so if the request for \"k\" is slower than the one for \"kurta\", it lands last and overwrites the right results. That's a race condition.",
      "For the volume, I debounce the input: I keep what the user types in local state and only use it once typing has paused for around 300 milliseconds. A small useDebouncedValue hook with setTimeout and a cleanup does it.",
      "For correctness, debouncing isn't enough, because a slow request can still overlap the next one. So the effect that fetches creates an AbortController and aborts it in its cleanup. When the query changes, the old request is cancelled, and even if it had answered, its result is ignored.",
      "Then I put the search in the URL with useSearchParams: the query, the filters and the page. The URL becomes the single source of truth, the effect depends on it, and the user gets a link they can share, a refresh that keeps their results, and a Back button that works. I write the query with replace so Back doesn't step through every half-typed word, and a new query resets the page to 1.",
    ],
    short: "Two fixes for two problems. Debounce the input so typing \"kurta\" sends one request, not five. Abort the previous request in the effect's cleanup so an older, slower response can never overwrite newer results. And keep the query, filters and page in the URL with useSearchParams, so the search survives a refresh, can be shared, and works with Back.",
    followUps: [
      { q: 'Debounce or throttle?', a: "Debounce waits until the input stops changing, which suits search: you want the final word. Throttle runs at most once per interval while the input keeps changing, which suits things like scroll or resize handlers that should update continuously." },
      { q: 'Would TanStack Query change this?', a: "It handles the race for you: each query key has its own cache entry and it passes an AbortSignal to the query function. You'd still debounce the input and keep the query in the URL, then use the URL values in the query key." },
      { q: 'Why replace instead of push when writing the query?', a: "With push, every settled word becomes a history entry, so Back walks through \"kur\", \"kurt\" and so on. Replace keeps one entry per search. Filters and pages can push, because each is a deliberate step the user may want to go back to." },
    ],
  },
  videoUrl: '',
};
