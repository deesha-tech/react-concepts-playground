import type { Episode } from './shell/types';

export const EPISODE: Episode = {
  n: 46,
  slug: '46-two-orders',
  title: 'Two Orders from One Click',
  layout: 'drawer',
  pattern: 'Idempotency keys',
  type: 'React Interview',
  summary: 'A double-click on "Place order", or a retry after a timeout, creates two orders and charges the customer twice. Disabling the button helps, but it can\'t stop a retry. Then fix it properly: the checkout creates one idempotency key per attempt and sends it as a header, and the server returns the same order for a repeated key.',
  concepts: ['Idempotency-Key header', 'Retries and timeouts', 'Pending state', 'crypto.randomUUID()', 'Server-side dedupe'],
  steps: [
    'Keep "Trap" selected and click "Simulate a double-click". The server\'s orders table shows two orders for one basket.',
    'Click "Simulate a timeout + retry": the client gives up after 1 s and sends again, while the server is still saving the first order. Two orders again.',
    'Switch to "Pattern" and try both. Every request carries the same Idempotency-Key, and the server answers the repeat with the order it already created.',
  ],
  challenges: [
    { level: 'Warm-up', text: 'In the Pattern, move newKey() inside placeOrder so every call makes a fresh key. Run "Simulate a timeout + retry" again. What happens to the orders table, and why?' },
    { level: 'Core', text: 'Make the mock server reject a repeated key whose body is different (another total) with a 422, the way real payment APIs do. Show the error in the checkout.' },
    { level: 'Stretch', text: 'Rewrite the Pattern checkout as a React 19 form action with useActionState and useFormStatus, keeping the key. What does the pending state look like now?' },
  ],
  tour: [
    { target: '.btn-double', title: 'A double-click', text: 'The classic checkout: every click is a POST. Simulate a double-click.', action: 'click', after: 1400 },
    { target: '.server', title: 'Two orders, one basket', text: 'The server can\'t tell the two requests apart, so it saved two orders and charged twice.' },
    { target: '.btn-retry', title: 'A retry is worse', text: 'The client times out after 1 s and retries. The server was still working on the first one.', action: 'click', after: 2400 },
    { target: "section[aria-label='Network and render timeline']", title: 'Both requests succeed', text: 'The first request was slow, not lost. Both finish, both create an order.' },
    { target: '.seg button:nth-of-type(2)', title: 'Now with a key', text: 'One idempotency key per checkout attempt, sent as a header.', action: 'click', after: 600 },
    { target: '.btn-retry', title: 'Retry again', text: 'Same slow network, same retry.', action: 'click', after: 2400 },
    { target: '.server', title: 'One order', text: 'The retry carried the same key, so the server returned the order it already made.' },
    { target: '.demo-card[data-code]', title: 'Made once, sent every time', text: 'The key is created when the checkout opens, not per request. The disabled button is the first guard; the key is the one that holds.' },
    { target: '.pg-drawer-pill', title: 'Your turn', text: 'Three challenges wait behind this button: your own repository, a trainer review, points and a leaderboard.' },
    { target: '.pg-iv-teaser', title: 'Ready for the interview', text: 'How to explain idempotency keys in an interview.' },
  ],
  challenge: 'Make the mock server reject a repeated key with a different body (a 422), and show the error in the checkout.',
  interview: {
    question: 'How do you stop a checkout from creating two orders when the user double-clicks or the request is retried?',
    answer: [
      "Disabling the button while the request is pending is the first step, and it stops most double-clicks. But it isn't enough on its own. A request can time out on the client while the server is still processing it, and then the client, a retry library or the user tries again. From the server's point of view that's a second, perfectly valid order.",
      "The real fix is an idempotency key. When the checkout attempt starts, the client generates a random key, for example with crypto.randomUUID(), and sends it with the POST as an Idempotency-Key header. Every retry of that same attempt sends the same key.",
      "The server stores the key with the result. If a request arrives with a key it has seen, it doesn't create anything new: it returns the stored order. It also has to handle the case where the first request is still running, by locking on the key or waiting for it, so two concurrent requests can't both create an order. Keys usually expire after a day or so.",
      "The important design choice is when you create the key: once per attempt, not once per request. If you make a new key inside the function that sends the request, every retry looks new and you're back where you started. After a successful order, the next checkout gets a new key.",
    ],
    short: "Disable the button while pending, but don't rely on it: timeouts and retries still send a second request. Generate one idempotency key per checkout attempt, send it as an Idempotency-Key header on every try, and have the server store it with the order and return the same order for a repeated key, including while the first request is still running.",
    followUps: [
      { q: 'Isn\'t POST supposed to be non-idempotent?', a: "By definition, yes: GET, PUT and DELETE are idempotent, POST isn't. The idempotency key is how you make one specific POST safe to retry. Stripe and most payment APIs work exactly this way." },
      { q: 'Where would you store the key on the client?', a: "In component state or a ref for the attempt, so it survives re-renders but not a new checkout. If the user could reload mid-payment, keep it in sessionStorage keyed by the cart, so a reload doesn't create a new key." },
      { q: 'What if the same key comes with a different body?', a: "That's a client bug or misuse, so the server should reject it, usually with 422 or 409, instead of returning the old result for a different request." },
    ],
  },
  videoUrl: '',
};
