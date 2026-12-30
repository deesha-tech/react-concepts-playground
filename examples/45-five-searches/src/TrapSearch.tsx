import { useEffect, useState } from 'react';
import { markKeystroke, searchProducts, typeWord, type SearchResult } from './catalogue';
import { ResultList } from './ResultList';

// TRAP: a request on every keystroke, no cleanup, and the query lives only in component state.
export function TrapSearch() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query) return;
    setLoading(true);
    searchProducts({ q: query }).then((r) => {
      setResult(r);          // whichever response arrives LAST wins, even if it's for "k"
      setLoading(false);
    });
  }, [query]);             // no cleanup: old requests keep running

  const onType = (value: string) => { markKeystroke(value); setQuery(value); };

  return (
    <>
      <div className="search-row">
        <label className="search">
          <span className="sr-only">Search products</span>
          <input type="search" value={query} placeholder="Search the shop…" onChange={(e) => onType(e.target.value)} />
        </label>
        <button className="btn btn-type" onClick={() => { setQuery(''); void typeWord('kurta', onType); }}>Type “kurta” for me</button>
      </div>
      <p className="url-bar">URL <code>/</code><span className="muted">the search isn't in the URL: refresh or share the link and it's gone</span></p>
      <ResultList result={result} loading={loading} wrong={!!result && result.query !== query && !loading} />
    </>
  );
}
