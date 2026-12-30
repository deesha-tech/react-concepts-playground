import { useState } from 'react';
import { createBrowserRouter, Link, NavLink, Outlet, useParams } from 'react-router';
import { RouterProvider } from 'react-router/dom'; // v8: RouterProvider lives in react-router/dom
import { formatPrice } from '@forms';                // the shared module every page imports
import { Checkout } from '@checkout';
import { PlaygroundShell } from './shell/PlaygroundShell';
import { RequestTimeline } from './shell/RequestTimeline';
import { CodePeek } from './shell/CodePeek';
import { timeline } from './shell/timeline';
import { EPISODE } from './episode';
import { PRODUCTS, findProduct } from './catalogue';
import { MEASURED } from './measured';
import { BUDGET_CODE, PATTERN_CODE, TRAP_CODE } from './code';
import './demo.css';

type View = 'trap' | 'pattern' | 'budget';

const NOTE: Record<View, string> = {
  trap: 'The shared forms module imports zod at the top so the checkout schema can live next to formatPrice. Every page imports formatPrice, so the bundler puts that whole module, zod included, in the first chunk. The home page downloads a validation library it never runs.',
  pattern: 'The shared module keeps only small helpers. The checkout loads its schema with import(), so the bundler splits zod into its own chunk, downloaded when a shopper reaches the form (the demo starts it on the first focus, so submit doesn\'t wait).',
  budget: 'A small Node script reads Vite\'s build manifest, adds up the first-load JavaScript and fails above the budget. npm run build runs it, so in CI a change that drags a heavy import back into the first load fails the build.',
};
const CODE: Record<View, { title: string; file: string; code: string }> = {
  trap: { title: 'Trap: a heavy import in a shared module', file: 'src/shared/forms.trap.ts', code: TRAP_CODE },
  pattern: { title: 'Pattern: import() on the form route', file: 'src/pages/Checkout.tsx', code: PATTERN_CODE },
  budget: { title: 'The budget check', file: 'scripts/check-budget.mjs', code: BUDGET_CODE },
};

const router = createBrowserRouter([
  {
    path: '/',
    Component: Shop,
    HydrateFallback: () => null,
    children: [
      { index: true, Component: Home },
      { path: 'products/:id', Component: ProductPage },
      { path: 'checkout', Component: Checkout },
    ],
  },
]);

export function App() {
  return (
    <PlaygroundShell episode={EPISODE}>
      <BundleDemo />
    </PlaygroundShell>
  );
}

function BundleDemo() {
  const [view, setView] = useState<View>(__VARIANT__);
  return (
    <div className="demo">
      <section className="demo-card" data-stage="try">
        <div className="demo-head">
          <span className="stage-tag">1 · Try it</span>
          <div className="seg" role="group" aria-label="Explain">
            <button aria-pressed={view === 'trap'} onClick={() => setView('trap')}>Trap<span className="seg-key"> · shared import</span></button>
            <button className="seg-good" aria-pressed={view === 'pattern'} onClick={() => setView('pattern')}>Pattern<span className="seg-key"> · import()</span></button>
            <button className="seg-good" aria-pressed={view === 'budget'} onClick={() => setView('budget')}>Budget<span className="seg-key"> · CI check</span></button>
          </div>
        </div>
        <div className="demo-body">
          <p className={`running running-${__VARIANT__}`}>
            Running now: the <b>{__VARIANT__ === 'trap' ? 'Trap' : 'Pattern'}</b> build
            {__VARIANT__ === 'trap' ? <> (<code>npm run dev:trap</code>). Run <code>npm run dev</code> for the Pattern.</> : <> (<code>npm run dev</code>). Run <code>npm run dev:trap</code> for the Trap.</>}
          </p>
          <Sizes view={view} />
          <RouterProvider router={router} />
        </div>
        <p className="demo-note">{NOTE[view]}</p>
      </section>

      <RequestTimeline minScaleMs={1500} />
      <CodePeek title={CODE[view].title} file={CODE[view].file} code={CODE[view].code} />
    </div>
  );
}

/** The measured first-load sizes of both builds (written by npm run measure). */
function Sizes({ view }: { view: View }) {
  const m = MEASURED;
  const max = Math.max(m.trap.gzip, m.pattern.gzip + (m.lazySchema?.gzip ?? 0), m.budgetKb) * 1.05;
  const pct = (n: number) => `${(n / max) * 100}%`;
  return (
    <div className="sizes" aria-label="First-load JavaScript, gzip">
      <div className={`size-row${view === 'trap' ? ' on' : ''}`}>
        <span className="size-name">Trap · first load</span>
        <span className="size-track"><i className="size-bar bar-trap" style={{ width: pct(m.trap.gzip) }} /><i className="size-budget" style={{ left: pct(m.budgetKb) }} /></span>
        <span className="size-n tag-bad">{m.trap.gzip} kB</span>
      </div>
      <div className={`size-row${view !== 'trap' ? ' on' : ''}`}>
        <span className="size-name">Pattern · first load</span>
        <span className="size-track">
          <i className="size-bar bar-pattern" style={{ width: pct(m.pattern.gzip) }} />
          {m.lazySchema && <i className="size-bar bar-lazy" style={{ left: pct(m.pattern.gzip), width: pct(m.lazySchema.gzip) }} title="Downloaded only on /checkout" />}
          <i className="size-budget" style={{ left: pct(m.budgetKb) }} />
        </span>
        <span className="size-n tag-ok">{m.pattern.gzip} kB</span>
      </div>
      <p className="size-legend">
        gzip, measured with <code>npm run measure</code> · <i className="key key-lazy" /> zod chunk on <code>/checkout</code> only: {m.lazySchema?.gzip} kB · <i className="key key-budget" /> budget {m.budgetKb} kB
      </p>
    </div>
  );
}

// ── The little shop ─────────────────────────────────────────────────────────────────────────────────
function Shop() {
  return (
    <div className="shop">
      <nav className="shop-nav" aria-label="Shop">
        <NavLink to="/" end onClick={() => timeline.reset('Navigate → /')}>Home</NavLink>
        {PRODUCTS.map((p) => <NavLink key={p.id} to={`/products/${p.id}`} onClick={() => timeline.reset(`Navigate → /products/${p.id}`)}>{p.title.split(',')[0]}</NavLink>)}
        <NavLink to="/checkout" className="nav-checkout" onClick={() => timeline.reset('Navigate → /checkout')}>Checkout</NavLink>
      </nav>
      <div className="shop-page"><Outlet /></div>
    </div>
  );
}

function Home() {
  return (
    <ul className="tiles">
      {PRODUCTS.map((p) => (
        <li key={p.id}><Link to={`/products/${p.id}`}><b>{p.title}</b><span>{formatPrice(p.price)}</span></Link></li>
      ))}
    </ul>
  );
}

function ProductPage() {
  const p = findProduct(Number(useParams().id));
  if (!p) return <p>No such product.</p>;
  return (
    <article className="product">
      <h3>{p.title}</h3>
      <p>{p.blurb}</p>
      <p className="product-price">{formatPrice(p.price)}</p>
      <Link className="btn btn-primary" to="/checkout" onClick={() => timeline.reset('Navigate → /checkout')}>Buy now</Link>
    </article>
  );
}
