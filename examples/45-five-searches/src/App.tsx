import { useState } from 'react';
import { createBrowserRouter, useLocation, useNavigate } from 'react-router';
import { RouterProvider } from 'react-router/dom'; // v8: RouterProvider lives in react-router/dom
import { PlaygroundShell } from './shell/PlaygroundShell';
import { RequestTimeline } from './shell/RequestTimeline';
import { CodePeek } from './shell/CodePeek';
import { timeline } from './shell/timeline';
import { EPISODE } from './episode';
import { TrapSearch } from './TrapSearch';
import { DebouncedSearch } from './DebouncedSearch';
import { PATTERN_CODE, TRAP_CODE } from './code';
import './demo.css';

type Mode = 'trap' | 'pattern';

const NOTE: Record<Mode, string> = {
  trap: 'Every keystroke fires a request and nothing cancels the old ones. Short queries are slower, so the answer for "k" arrives last and overwrites the results for "kurta". The search lives in component state, so a refresh or a shared link loses it.',
  pattern: 'The input waits until typing pauses for 350 ms, then writes the search to the URL. The URL drives one request, and a newer search aborts the older request, so a stale answer can never land. Filters and the page number sit in the URL too: refresh, share or press Back.',
};
const CODE: Record<Mode, { title: string; file: string; code: string }> = {
  trap: { title: 'Trap: a request per keystroke', file: 'src/TrapSearch.tsx', code: TRAP_CODE },
  pattern: { title: 'Pattern: debounce, cancel, keep it in the URL', file: 'src/DebouncedSearch.tsx', code: PATTERN_CODE },
};

const router = createBrowserRouter([{ path: '*', Component: SearchDemo }]);

export function App() {
  return (
    <PlaygroundShell episode={EPISODE}>
      <RouterProvider router={router} />
    </PlaygroundShell>
  );
}

function SearchDemo() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState<Mode>(() => (location.search ? 'pattern' : 'trap'));   // a shared link opens the Pattern
  const switchMode = (next: Mode) => {
    timeline.reset(`Switched to ${next === 'trap' ? 'Trap' : 'Pattern'}`);
    navigate({ search: '' }, { replace: true });            // each version starts with a clean URL
    setMode(next);
  };
  return (
    <div className="demo">
      <section className="demo-card" data-stage="try">
        <div className="demo-head">
          <span className="stage-tag">1 · Try it</span>
          <div className="seg" role="group" aria-label="Version">
            <button aria-pressed={mode === 'trap'} onClick={() => switchMode('trap')}>Trap<span className="seg-key"> · a request per key</span></button>
            <button className="seg-good" aria-pressed={mode === 'pattern'} onClick={() => switchMode('pattern')}>Pattern<span className="seg-key"> · debounced, in the URL</span></button>
          </div>
        </div>
        <div className="demo-body">
          {mode === 'trap' ? <TrapSearch key="trap" /> : <DebouncedSearch key="pattern" />}
        </div>
        <p className="demo-note">{NOTE[mode]}</p>
      </section>

      <RequestTimeline minScaleMs={2600} />
      <CodePeek title={CODE[mode].title} file={CODE[mode].file} code={CODE[mode].code} />
    </div>
  );
}
