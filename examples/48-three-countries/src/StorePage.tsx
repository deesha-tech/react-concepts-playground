import { data, isRouteErrorResponse, Link, NavLink, useLoaderData, useParams, useRouteError, type LoaderFunctionArgs } from 'react-router';
import { getProducts, PRODUCTS, type Product } from './catalogue';
import { STORES, STORE_CODES, deliveryDate, formatDate, formatPrice, isStoreCode, type Store } from './stores';

/** The route loader: the store code comes from the URL, and an unknown one is a 404. */
export async function storeLoader({ params }: LoaderFunctionArgs) {
  if (!isStoreCode(params.store)) throw data(`No store called "${params.store}"`, { status: 404 });
  return getProducts(params.store);
}

// PATTERN: /in, /uk or /de picks the store. Every price and date goes through Intl with that store's locale.
export function StorePage() {
  const { store: code } = useParams();
  const products = useLoaderData() as Product[];
  const store: Store = STORES[isStoreCode(code) ? code : 'in'];
  const delivery = formatDate(store, deliveryDate(store));

  return (
    <div className="store" lang={store.locale}>
      <div className="store-bar">
        <nav className="store-switch" aria-label="Store">
          {STORE_CODES.map((c) => (
            <NavLink key={c} to={`/${c}`} className="store-link">{STORES[c].flag} {STORES[c].name}</NavLink>
          ))}
        </nav>
        <span className="url-bar">URL <code>/{store.code}</code> <span className="muted">{store.locale} · {store.currency}</span></span>
      </div>
      <ul className="grid">
        {products.map((p) => (
          <li key={p.id} className="tile">
            <span className="tile-title">{p.title}</span>
            <span className="tile-price">{formatPrice(store, p.prices[store.code])}</span>
            <span className="tile-date">Delivery by {delivery}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The same product in all three stores, side by side. */
export function SameProduct() {
  const today = new Date();
  return (
    <table className="compare">
      <caption>One product, three stores</caption>
      <thead><tr><th scope="col">Product</th>{STORE_CODES.map((c) => <th key={c} scope="col">{STORES[c].flag} /{c}</th>)}</tr></thead>
      <tbody>
        {PRODUCTS.map((p) => (
          <tr key={p.id}><th scope="row">{p.title}</th>{STORE_CODES.map((c) => <td key={c} lang={STORES[c].locale}>{formatPrice(STORES[c], p.prices[c])}</td>)}</tr>
        ))}
        <tr className="compare-date"><th scope="row">Delivery by</th>{STORE_CODES.map((c) => <td key={c} lang={STORES[c].locale}>{formatDate(STORES[c], deliveryDate(STORES[c], today))}</td>)}</tr>
      </tbody>
    </table>
  );
}

export function UnknownStore() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error) ? `${error.status} · ${String(error.data)}` : 'Something went wrong';
  return (
    <div className="store-error" role="alert">
      <b>{message}</b>
      <span>Pick a store: {STORE_CODES.map((c) => <Link key={c} to={`/${c}`}>/{c} </Link>)}</span>
    </div>
  );
}
