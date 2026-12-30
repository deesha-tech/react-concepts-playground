import { useState } from 'react';
import { useLoaderData } from 'react-router';
import type { Product } from './catalogue';

const SYMBOLS = { in: '₹', uk: '£', de: '€' } as const;
type Code = keyof typeof SYMBOLS;

// TRAP: the store is component state (gone on refresh, impossible to link to), and prices and dates
// are glued together by hand: a symbol in front, two decimals, the browser's own date format.
export function TrapStore() {
  const products = useLoaderData() as Product[];
  const [store, setStore] = useState<Code>('in');
  const delivery = new Date();
  delivery.setDate(delivery.getDate() + 3);

  return (
    <div className="store">
      <div className="store-bar">
        <label>Store{' '}
          <select value={store} onChange={(e) => setStore(e.target.value as Code)}>
            <option value="in">India</option><option value="uk">United Kingdom</option><option value="de">Germany</option>
          </select>
        </label>
        <span className="url-bar">URL <code>/</code> <span className="muted">the store isn't in it</span></span>
      </div>
      <ul className="grid">
        {products.map((p) => (
          <li key={p.id} className="tile">
            <span className="tile-title">{p.title}</span>
            {/* "₹1499.00", "€14.99": no grouping, symbol always in front, always a full stop */}
            <span className="tile-price">{SYMBOLS[store]}{p.prices[store].toFixed(2)}</span>
            {/* The VISITOR's browser decides: 1/4/2027 for one, 4.1.2027 for another */}
            <span className="tile-date">Delivery by {delivery.toLocaleDateString()}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
