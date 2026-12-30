// One storefront, three stores. Each store is a locale plus a currency, and Intl does the formatting.
// The store code lives in the URL (/in, /uk, /de), so a link always opens the right store.

export const STORES = {
  in: { code: 'in', name: 'India', flag: '🇮🇳', locale: 'en-IN', currency: 'INR', deliveryDays: 3 },
  uk: { code: 'uk', name: 'United Kingdom', flag: '🇬🇧', locale: 'en-GB', currency: 'GBP', deliveryDays: 4 },
  de: { code: 'de', name: 'Germany', flag: '🇩🇪', locale: 'de-DE', currency: 'EUR', deliveryDays: 5 },
} as const;

export type StoreCode = keyof typeof STORES;
export type Store = (typeof STORES)[StoreCode];
export const STORE_CODES = Object.keys(STORES) as StoreCode[];

export function isStoreCode(value: string | undefined): value is StoreCode {
  return value !== undefined && value in STORES;
}

// Intl formatters are slow to create and cheap to reuse, so make one per store and keep it.
const priceFormats = new Map<StoreCode, Intl.NumberFormat>();
const dateFormats = new Map<StoreCode, Intl.DateTimeFormat>();

/** 1499 in /in → "₹1,499.00" · 14.99 in /uk → "£14.99" · 14.99 in /de → "14,99 €" */
export function formatPrice(store: Store, amount: number): string {
  let f = priceFormats.get(store.code);
  if (!f) {
    f = new Intl.NumberFormat(store.locale, { style: 'currency', currency: store.currency });
    priceFormats.set(store.code, f);
  }
  return f.format(amount);
}

/** The same day, written the way each country writes it: "Mon, 4 Jan" · "Mon 4 Jan" · "Mo., 4. Jan." */
export function formatDate(store: Store, date: Date): string {
  let f = dateFormats.get(store.code);
  if (!f) {
    f = new Intl.DateTimeFormat(store.locale, { weekday: 'short', day: 'numeric', month: 'short' });
    dateFormats.set(store.code, f);
  }
  return f.format(date);
}

export function deliveryDate(store: Store, from = new Date()): Date {
  const d = new Date(from);
  d.setDate(d.getDate() + store.deliveryDays);
  return d;
}
