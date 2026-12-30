# Ep 45 · Five Searches for One Word

**Type "kurta" into a shop search and it fires five requests, one per letter.** The slow answer for "k" arrives last and overwrites the right results. This example fixes it three ways at once: a debounced input, cancelled stale requests, and the search kept in the URL.

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/deesha-tech/react-concepts-playground/tree/main/examples/45-five-searches?file=src/DebouncedSearch.tsx)

## What you'll see

The **Trap** keeps the query in `useState` and fetches in a `useEffect` on every change, with no cleanup. Typing "kurta" sends `k`, `ku`, `kur`, `kurt` and `kurta`. The fake server answers short queries more slowly, like a real search that matches more rows, so the response for "k" lands last and the timeline marks it **stale**.

The **Pattern** does three things:

1. **Debounce.** `useDebouncedValue(text, 350)` only passes the text on once typing pauses.
2. **Cancel.** The fetching effect creates an `AbortController` and aborts it in its cleanup, so a newer search cancels the older request.
3. **URL as state.** `useSearchParams` holds `q`, `cat` and `page`. Refresh, share the link or press Back and you get the same results. The query is written with `replace`, so Back doesn't step through every half-typed word, and a new query resets the page to 1.

The **Network and render timeline** shows every keystroke and request. The shop and its search server are a small in-browser fake with deliberate delays: no network calls.

## How to play

1. Keep **Trap** selected and click **Type “kurta” for me**. Count the requests and spot the stale one.
2. Switch to **Pattern** and type again: one request, and `?q=kurta` in the URL.
3. Pick a category and go to page 2, then refresh the preview or press Back.

## Your challenges

This example comes with three challenges (warm-up, core and stretch). Take them in the [learning portal](https://www.deeshatechacademy.com/learn?next=/learn/playground/react/45-five-searches&utm_source=github&utm_medium=challenges&utm_campaign=react-series&utm_content=45-five-searches): commit your solution to your own repository, get it reviewed, and climb the leaderboard.

## Where to look

| File | What's in it |
|---|---|
| [`src/TrapSearch.tsx`](src/TrapSearch.tsx) | A request per keystroke, no cleanup, query in component state |
| [`src/DebouncedSearch.tsx`](src/DebouncedSearch.tsx) | Debounce, AbortController, and `q`, `cat`, `page` in the URL |
| [`src/useDebouncedValue.ts`](src/useDebouncedValue.ts) | The debounce hook: `setTimeout` plus a cleanup |
| [`src/catalogue.ts`](src/catalogue.ts) | The products and the fake search server, drawn on the timeline |

## The interview answer

"Two fixes for two problems. Debounce the input so typing "kurta" sends one request, not five. Abort the previous request in the effect's cleanup so an older, slower response can never overwrite newer results. And keep the query, filters and page in the URL with useSearchParams, so the search survives a refresh, can be shared, and works with Back."

---

📺 Watch the episode on our YouTube and Instagram · 🚀 Build a full production-ready React app, live: [React Application Development](https://www.deeshatechacademy.com/academy/courses/react-application-development?utm_source=github&utm_medium=readme&utm_campaign=react-series&utm_content=45-five-searches)
