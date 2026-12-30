import { createBrowserRouter, Outlet, useLocation, useNavigate, useNavigation } from 'react-router';
import { RouterProvider } from 'react-router/dom'; // v8: RouterProvider lives in react-router/dom
import { PlaygroundShell } from './shell/PlaygroundShell';
import { RequestTimeline } from './shell/RequestTimeline';
import { CodePeek } from './shell/CodePeek';
import { timeline } from './shell/timeline';
import { EPISODE } from './episode';
import { getProducts } from './catalogue';
import { TrapStore } from './TrapStore';
import { SameProduct, StorePage, UnknownStore, storeLoader } from './StorePage';
import { PATTERN_CODE, TRAP_CODE } from './code';
import './demo.css';

type Mode = 'trap' | 'pattern';

const NOTE: Record<Mode, string> = {
  trap: 'The store is a dropdown in component state, so a refresh resets it and nobody can send a link to the UK store. Prices are glued together by hand: "₹1499.00" has no grouping and "€14.99" is how nobody in Germany writes it. The date follows the visitor\'s browser, not the store.',
  pattern: 'The store code is the first URL segment: /in, /uk or /de. The route loader reads it (an unknown code is a 404), and every price and date goes through Intl.NumberFormat and Intl.DateTimeFormat with that store\'s locale and currency. The same kurta reads ₹1,499.00, £14.99 and 14,99 €.',
};
const CODE: Record<Mode, { title: string; file: string; code: string }> = {
  trap: { title: 'Trap: the store in state, formats glued by hand', file: 'src/TrapStore.tsx', code: TRAP_CODE },
  pattern: { title: 'Pattern: the store in the URL, Intl for formats', file: 'src/stores.ts', code: PATTERN_CODE },
};

const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    HydrateFallback: () => null,
    children: [
      { index: true, loader: () => getProducts('any'), Component: TrapStore },      // TRAP: no store in the URL
      { path: ':store', loader: storeLoader, Component: StorePage, ErrorBoundary: UnknownStore },  // PATTERN
    ],
  },
]);

export function App() {
  return (
    <PlaygroundShell episode={EPISODE}>
      <RouterProvider router={router} />
    </PlaygroundShell>
  );
}

function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const navigation = useNavigation();
  const mode: Mode = location.pathname === '/' ? 'trap' : 'pattern';
  const go = (to: string, label: string) => { timeline.reset(label); void navigate(to); };

  return (
    <div className="demo">
      <section className="demo-card" data-stage="try">
        <div className="demo-head">
          <span className="stage-tag">1 · Try it</span>
          <div className="seg" role="group" aria-label="Version">
            <button aria-pressed={mode === 'trap'} onClick={() => go('/', 'Switched to Trap')}>Trap<span className="seg-key"> · hand-made formats</span></button>
            <button className="seg-good" aria-pressed={mode === 'pattern'} onClick={() => go('/in', 'Switched to Pattern → /in')}>Pattern<span className="seg-key"> · /:store + Intl</span></button>
          </div>
        </div>
        <div className={`demo-body${navigation.state === 'loading' ? ' is-loading' : ''}`}>
          <Outlet />
          {mode === 'pattern' && <SameProduct />}
        </div>
        <p className="demo-note">{NOTE[mode]}</p>
      </section>

      <RequestTimeline minScaleMs={1600} />
      <CodePeek title={CODE[mode].title} file={CODE[mode].file} code={CODE[mode].code} />
    </div>
  );
}
