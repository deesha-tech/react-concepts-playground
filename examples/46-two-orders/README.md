# Ep 46 · Two Orders from One Click

**A double-click on "Place order", or a retry after a timeout, creates two orders and charges the customer twice.** This example shows why disabling the button isn't enough, then fixes it with an idempotency key: one per checkout attempt, sent as a header, remembered by the server.

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/deesha-tech/react-concepts-playground/tree/main/examples/46-two-orders?file=src/IdempotentCheckout.tsx)

## What you'll see

The **Trap** posts the basket on every click. The button is never disabled, and nothing tells the server that two requests belong to the same checkout. **Simulate a double-click** saves two orders. **Simulate a timeout + retry** is the sneakier case: the client gives up after 1 second and sends again while the server is still saving the first order, so both succeed.

The **Pattern**:

- creates an `Idempotency-Key` with `crypto.randomUUID()` **once**, when the checkout opens, and keeps it in state;
- sends it as a header on every try, including the retry;
- disables the button while the request is pending.

The **mock server** (in [`src/server.ts`](src/server.ts), running in the browser) stores each key with the order it created. A repeat with a known key gets the same order back, even if it arrives while the first request is still running. The **Server · orders table** panel shows exactly what got saved.

## How to play

1. Keep **Trap** selected: click **Simulate a double-click**, then **Simulate a timeout + retry**. Count the orders.
2. Switch to **Pattern** and try both again. One order each time, and the repeat shows as answered with the existing order.
3. Click **Start a new checkout**: a new attempt gets a new key.

## Your challenges

This example comes with three challenges (warm-up, core and stretch). Take them in the [learning portal](https://www.deeshatechacademy.com/learn?next=/learn/playground/react/46-two-orders&utm_source=github&utm_medium=challenges&utm_campaign=react-series&utm_content=46-two-orders): commit your solution to your own repository, get it reviewed, and climb the leaderboard.

## Where to look

| File | What's in it |
|---|---|
| [`src/TrapCheckout.tsx`](src/TrapCheckout.tsx) | A POST per click, no key, button never disabled |
| [`src/IdempotentCheckout.tsx`](src/IdempotentCheckout.tsx) | One key per attempt, sent as a header, pending state, retry with the same key |
| [`src/server.ts`](src/server.ts) | The mock order server: a key → order map, including requests still in flight |

## The interview answer

"Disable the button while pending, but don't rely on it: timeouts and retries still send a second request. Generate one idempotency key per checkout attempt, send it as an Idempotency-Key header on every try, and have the server store it with the order and return the same order for a repeated key, including while the first request is still running."

---

📺 Watch the episode on our YouTube and Instagram · 🚀 Build a full production-ready React app, live: [React Application Development](https://www.deeshatechacademy.com/academy/courses/react-application-development?utm_source=github&utm_medium=readme&utm_campaign=react-series&utm_content=46-two-orders)
