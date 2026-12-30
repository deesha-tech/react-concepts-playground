// A small ShopCentral catalogue and a fake search server, all drawn on the request timeline.
// Nothing here leaves the browser: the "server" is a function with a delay.
import { fakeFetch, timeline } from './shell/timeline';

export type Category = 'all' | 'clothing' | 'tea' | 'audio' | 'home';
export interface Product { id: number; title: string; category: Exclude<Category, 'all'>; price: number }
export interface SearchResult { query: string; items: Product[]; total: number; page: number; pages: number }

export const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'all', label: 'All categories' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'tea', label: 'Tea' },
  { value: 'audio', label: 'Audio' },
  { value: 'home', label: 'Home' },
];

const PRODUCTS: Product[] = [
  { id: 1, title: 'Cotton kurta, indigo', category: 'clothing', price: 1499 },
  { id: 2, title: 'Linen kurta, off-white', category: 'clothing', price: 1899 },
  { id: 3, title: 'Block-print kurta', category: 'clothing', price: 1299 },
  { id: 4, title: 'Chikankari kurta', category: 'clothing', price: 2199 },
  { id: 5, title: "Kids' cotton kurta", category: 'clothing', price: 899 },
  { id: 6, title: 'Silk kurta, maroon', category: 'clothing', price: 3499 },
  { id: 7, title: 'Kurta pyjama set', category: 'clothing', price: 2499 },
  { id: 8, title: 'Kolhapuri chappals', category: 'clothing', price: 999 },
  { id: 9, title: 'Assam tea, 250 g', category: 'tea', price: 349 },
  { id: 10, title: 'Darjeeling first flush, 100 g', category: 'tea', price: 599 },
  { id: 11, title: 'Masala chai mix', category: 'tea', price: 199 },
  { id: 12, title: 'Nilgiri green tea', category: 'tea', price: 299 },
  { id: 13, title: 'Wireless earbuds', category: 'audio', price: 2499 },
  { id: 14, title: 'Neckband earphones', category: 'audio', price: 1299 },
  { id: 15, title: 'Bluetooth speaker', category: 'audio', price: 1999 },
  { id: 16, title: 'Brass diya', category: 'home', price: 449 },
  { id: 17, title: 'Steel tiffin', category: 'home', price: 799 },
  { id: 18, title: 'Jute tote bag', category: 'home', price: 349 },
];

export const PAGE_SIZE = 3;
export const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

function search(q: string, category: Category, page: number): SearchResult {
  const term = q.trim().toLowerCase();
  const all = PRODUCTS.filter((p) => (category === 'all' || p.category === category) && p.title.toLowerCase().includes(term));
  const pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  const safe = Math.min(Math.max(1, page), pages);
  return { query: q, items: all.slice((safe - 1) * PAGE_SIZE, safe * PAGE_SIZE), total: all.length, page: safe, pages };
}

/**
 * GET /search. Short queries match more rows, so the fake server answers them more slowly:
 * "k" takes 1.5 s, "kurta" 0.6 s. That's how an old response ends up arriving last.
 */
export function searchProducts(params: { q: string; category?: Category; page?: number }, signal?: AbortSignal): Promise<SearchResult> {
  const { q, category = 'all', page = 1 } = params;
  const ms = 400 + Math.max(0, 6 - q.trim().length) * 220;
  const qs = new URLSearchParams({ q });
  if (category !== 'all') qs.set('cat', category);
  if (page > 1) qs.set('page', String(page));
  return fakeFetch(`GET /search?${qs}`, ms, () => search(q, category, page), { signal, group: 'search' });
}

// ── Keystrokes on the timeline ──────────────────────────────────────────────────────────────────────
let lastKey = 0;
/** Starts a fresh recording when typing begins after a pause, then marks the keystroke. */
export function markKeystroke(value: string) {
  const now = performance.now();
  if (now - lastKey > 1500) timeline.reset('Start typing');
  lastKey = now;
  timeline.mark(value ? `key "${value.at(-1)}" → "${value}"` : 'cleared');
}

/** Types a word one letter at a time, like a person would (for the demo button and the tour). */
export function typeWord(word: string, onType: (value: string) => void, gap = 160): Promise<void> {
  return new Promise((resolve) => {
    let i = 0;
    const next = () => {
      i += 1;
      onType(word.slice(0, i));
      if (i < word.length) setTimeout(next, gap);
      else resolve();
    };
    next();
  });
}
