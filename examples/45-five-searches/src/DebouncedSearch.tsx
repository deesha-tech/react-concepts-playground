import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { CATEGORIES, markKeystroke, searchProducts, typeWord, type Category, type SearchResult } from './catalogue';
import { useDebouncedValue } from './useDebouncedValue';
import { ResultList } from './ResultList';

// PATTERN: the URL holds the search (q, cat, page). The input is debounced before it reaches the URL,
// and every request is cancelled as soon as a newer one replaces it.
export function DebouncedSearch() {
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const category = (params.get('cat') ?? 'all') as Category;
  const page = Number(params.get('page') ?? '1');

  // What the input shows right now. It follows the URL when the URL changes (Back, a shared link).
  const [text, setText] = useState(q);
  const [urlQ, setUrlQ] = useState(q);
  if (q !== urlQ) { setUrlQ(q); setText(q); }

  const settled = useDebouncedValue(text, 350);

  // Typing has settled: write it to the URL. `replace`, so Back doesn't step through every letter.
  useEffect(() => {
    if (settled === q) return;
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (settled) next.set('q', settled); else next.delete('q');
      next.delete('page');                                     // a new search starts on page 1
      return next;
    }, { replace: true });
  }, [settled]);                                             // runs only when the typing settles

  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);

  // One request per settled search. A newer search aborts the older request, so a stale answer can't land.
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    searchProducts({ q, category, page }, controller.signal)
      .then((r) => {
        if (controller.signal.aborted) return;                // belt and braces: ignore anything stale
        setResult(r);
        setLoading(false);
      })
      .catch((e: unknown) => { if (!(e instanceof DOMException && e.name === 'AbortError')) setLoading(false); });
    return () => controller.abort();
  }, [q, category, page]);

  const set = (key: string, value: string | null) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value === null) next.delete(key); else next.set(key, value);
      if (key !== 'page') next.delete('page');
      return next;
    });

  const onType = (value: string) => { markKeystroke(value); setText(value); };

  return (
    <>
      <div className="search-row">
        <label className="search">
          <span className="sr-only">Search products</span>
          <input type="search" value={text} placeholder="Search the shop…" onChange={(e) => onType(e.target.value)} />
        </label>
        <label className="filter">
          <span className="sr-only">Category</span>
          <select value={category} onChange={(e) => set('cat', e.target.value === 'all' ? null : e.target.value)}>
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </label>
        <button className="btn btn-type" onClick={() => { setText(''); void typeWord('kurta', onType); }}>Type “kurta” for me</button>
      </div>
      <p className="url-bar">URL <code>{location.pathname}{location.search}</code><span className="muted">refresh, share or press Back: the search survives</span></p>
      <ResultList result={result} loading={loading} />
      {result && result.pages > 1 && (
        <nav className="pager" aria-label="Pages">
          <button className="btn" disabled={result.page <= 1} onClick={() => set('page', String(result.page - 1))}>← Previous</button>
          <span>Page {result.page} of {result.pages}</span>
          <button className="btn btn-next" disabled={result.page >= result.pages} onClick={() => set('page', String(result.page + 1))}>Next →</button>
        </nav>
      )}
    </>
  );
}
