# Ep 48 · One Shop, Three Countries

**One storefront, three stores: India (en-IN, INR), the UK (en-GB, GBP) and Germany (de-DE, EUR).** Glue prices together by hand and you get "₹1499.00" and "€14.99". Put the store in the URL and let `Intl` format every price and date: the same kurta reads **₹1,499.00 · £14.99 · 14,99 €**.

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/deesha-tech/react-concepts-playground/tree/main/examples/48-three-countries?file=src/stores.ts)

## What you'll see

The **Trap** keeps the store in a dropdown's `useState`. A refresh resets it, and nobody can share a link to the UK store. Prices are a symbol plus `toFixed(2)`, so India loses its grouping and Germany gets the symbol in front and a full stop. Dates use `toLocaleDateString()` with no locale, so the visitor's browser decides the format, not the store.

The **Pattern**:

- the store code is the first URL segment, `/:store` (`/in`, `/uk`, `/de`), read by a React Router loader that returns a 404 for an unknown code (try `/fr`);
- each store is configuration: a `locale` and a `currency` ([`src/stores.ts`](src/stores.ts));
- `Intl.NumberFormat(locale, { style: 'currency', currency })` formats prices, including Indian lakh grouping (₹1,24,999.00) and German `1.399,00 €`;
- `Intl.DateTimeFormat(locale, …)` formats the delivery date;
- formatters are created once per store and reused, and the store's content gets a `lang` attribute.

The prices are **demo data**, one price per store as a business would set it, not exchange-rate conversions. They exist only to show the formatting. The timeline shows each store's products request.

## How to play

1. **Trap:** switch the dropdown to Germany, then refresh the preview.
2. **Pattern:** click the UK and Germany links and watch the URL, the prices and the dates.
3. Read the comparison table, then type `/fr` after the preview URL.

## Your challenges

This example comes with three challenges (warm-up, core and stretch). Take them in the [learning portal](https://www.deeshatechacademy.com/learn?next=/learn/playground/react/48-three-countries&utm_source=github&utm_medium=challenges&utm_campaign=react-series&utm_content=48-three-countries): commit your solution to your own repository, get it reviewed, and climb the leaderboard.

## Where to look

| File | What's in it |
|---|---|
| [`src/stores.ts`](src/stores.ts) | The three stores, and the cached `Intl` price and date formatters |
| [`src/StorePage.tsx`](src/StorePage.tsx) | The `/:store` loader, the storefront and the three-store table |
| [`src/TrapStore.tsx`](src/TrapStore.tsx) | The store in state, prices and dates glued by hand |
| [`src/catalogue.ts`](src/catalogue.ts) | Products with one price per store (demo data) |

## The interview answer

"Put the store in the URL (/in, /uk, /de) so it's shareable and the loader can 404 unknown codes. Each store has a locale and a currency. Format every price with Intl.NumberFormat and every date with Intl.DateTimeFormat using that store's locale, reuse the formatters, and get the prices per store from the server instead of converting them in the browser."

---

📺 Watch the episode on our YouTube and Instagram · 🚀 Build a full production-ready React app, live: [React Application Development](https://www.deeshatechacademy.com/academy/courses/react-application-development?utm_source=github&utm_medium=readme&utm_campaign=react-series&utm_content=48-three-countries)
