import { inr, type SearchResult } from './catalogue';

/** The results grid: the same in both versions, so only the data loading differs. */
export function ResultList({ result, loading, wrong }: { result: SearchResult | null; loading: boolean; wrong?: boolean }) {
  if (!result) return <p className="muted">{loading ? 'Searching…' : 'Type to search the shop.'}</p>;
  return (
    <div className={`results${loading ? ' results-busy' : ''}${wrong ? ' results-wrong' : ''}`} aria-live="polite">
      <p className="results-meta">
        {result.total} result{result.total === 1 ? '' : 's'} for <b>“{result.query || 'everything'}”</b>
        {wrong && <span className="tag-bad"> · stale: these are results for an older query</span>}
      </p>
      {result.items.length === 0 ? <p className="muted">No products match.</p> : (
        <ul className="cards">
          {result.items.map((p) => (
            <li key={p.id} className="card">
              <span className={`card-tile tile-${p.category}`} aria-hidden="true">{p.title.charAt(0)}</span>
              <span className="card-title">{p.title}</span>
              <span className="card-price">{inr.format(p.price)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
