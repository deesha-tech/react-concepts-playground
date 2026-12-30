import type { Episode } from './shell/types';

export const EPISODE: Episode = {
  n: 48,
  slug: '48-three-countries',
  title: 'One Shop, Three Countries',
  layout: 'drawer',
  pattern: 'Store in the URL, Intl for formats',
  type: 'React Pattern',
  summary: 'One storefront, three stores: India (en-IN, INR), the UK (en-GB, GBP) and Germany (de-DE, EUR). Glue prices together by hand and you get "₹1499.00" and "€14.99". Put the store in the URL instead (/in, /uk, /de) and let Intl.NumberFormat and Intl.DateTimeFormat do the formatting: the same kurta reads ₹1,499.00, £14.99 and 14,99 €.',
  concepts: ['Intl.NumberFormat', 'Intl.DateTimeFormat', 'Locale vs currency', 'Route params', 'lang attribute'],
  steps: [
    'Keep "Trap" selected and switch the store dropdown. Look at the German price and the delivery date, then refresh the preview: back to India.',
    'Switch to "Pattern". The URL is /in. Click the UK and Germany links: the URL changes, and prices, grouping and dates follow each store.',
    'Read the table: the same four products in all three stores. Try /fr in the address bar to see the 404 for an unknown store.',
  ],
  challenges: [
    { level: 'Warm-up', text: 'Add a US store (en-US, USD) to STORES and give every product a US price. How many files did you have to touch?' },
    { level: 'Core', text: 'Show the saree price in compact notation in the product grid (₹1.2L, £1.2K, 1399 €) with notation: "compact", but keep the full price on hover. What does each locale do differently?' },
    { level: 'Stretch', text: 'Add a /:store/products/:id route whose loader 404s for an unknown product, and a "relative" delivery line ("in 3 days", "in 3 Tagen") with Intl.RelativeTimeFormat.' },
  ],
  tour: [
    { target: '.store-bar select', title: 'Pick a store', text: 'The classic way: a dropdown in component state. Choose Germany.' },
    { target: '.grid', title: 'Glued by hand', text: '"€14.99" is not how Germany writes a price, "₹1499.00" has no grouping, and the date follows the visitor\'s browser.' },
    { target: '.seg button:nth-of-type(2)', title: 'Now the pattern', text: 'The store moves into the URL.', action: 'click', after: 700 },
    { target: '.url-bar', title: 'The store is in the URL', text: '/in, /uk or /de. A refresh keeps it, and you can send someone a link to the German store.' },
    { target: '.store-switch', title: 'Switch stores', text: 'Each link is a navigation. Try the UK and Germany.' },
    { target: '.compare', title: 'Same product, three stores', text: 'Intl formats each price and date with the store\'s locale and currency: ₹1,49,999.00 even uses Indian grouping.' },
    { target: '.pg-drawer-pill', title: 'Your turn', text: 'Three challenges wait behind this button: your own repository, a trainer review, points and a leaderboard.' },
    { target: '.pg-iv-teaser', title: 'Ready for the interview', text: 'How to explain locale-aware formatting in an interview.' },
  ],
  challenge: 'Add a US store (en-US, USD) to STORES and give every product a US price. How many files did you touch?',
  interview: {
    question: 'How would you build one React storefront that serves India, the UK and Germany, with the right prices and dates for each?',
    answer: [
      "I'd treat each country as a store, and put the store in the URL as the first segment: /in, /uk, /de. That makes it shareable, refresh-proof and crawlable, and the route loader can read it and return a 404 for an unknown store. Keeping it in component state or only in localStorage loses all of that.",
      "Each store is configuration: a locale and a currency, like en-IN with INR, en-GB with GBP, de-DE with EUR. Locale and currency are separate on purpose: a UK customer could pay in euros, and the formatting would still follow en-GB.",
      "For display I never glue strings together. Intl.NumberFormat with style currency gives ₹1,499.00 with Indian grouping, £14.99, and 14,99 € with the symbol after and a decimal comma. Intl.DateTimeFormat writes dates the way each country reads them. I create the formatters once per store and reuse them, because constructing them is relatively expensive.",
      "Prices themselves come from the server per store, set by the business, not converted in the browser with an exchange rate. Money should be stored as integers in minor units, or decimals on the server, never as floating-point maths in the UI. And I set the lang attribute on the content so screen readers pronounce it correctly.",
    ],
    short: "Put the store in the URL (/in, /uk, /de) so it's shareable and the loader can 404 unknown codes. Each store has a locale and a currency. Format every price with Intl.NumberFormat and every date with Intl.DateTimeFormat using that store's locale, reuse the formatters, and get the prices per store from the server instead of converting them in the browser.",
    followUps: [
      { q: 'Why not just use the browser\'s locale?', a: "Because the store decides the currency and the prices, not the visitor's browser. A German visitor on the UK store should still see pounds. You can use navigator.languages to suggest a store on the first visit, then let the URL decide." },
      { q: 'What about translations?', a: "Formatting and translation are separate problems. Intl handles numbers, dates, plurals and lists; a library like FormatJS (react-intl) or i18next handles the words, with the store's locale passed in." },
      { q: 'Why does 14,99 € have a space before the symbol?', a: "It's a non-breaking space, part of the German format. That's a good reason not to compare formatted strings in tests: compare against Intl's own output, or use formatToParts." },
    ],
  },
  videoUrl: '',
};
