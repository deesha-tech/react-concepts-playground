import { useRef, useState } from 'react';
import { RouterProvider } from 'react-router/dom'; // v8: RouterProvider lives in react-router/dom
import { PlaygroundShell } from './shell/PlaygroundShell';
import { RequestTimeline } from './shell/RequestTimeline';
import { CodePeek } from './shell/CodePeek';
import { timeline } from './shell/timeline';
import { EPISODE } from './episode';
import { router } from './Shop';
import { setRegression, useRegression } from './release';
import { runJourney, type StepResult } from './runner';
import { REGRESSION_CODE, TEST_CODE, WORKFLOW_CODE } from './code';
import './demo.css';

type View = 'test' | 'workflow' | 'regression';
type Gate = 'idle' | 'running' | 'passed' | 'failed';

const CODE: Record<View, { title: string; file: string; code: string }> = {
  test: { title: 'The journey: e2e/journey.spec.ts', file: 'e2e/journey.spec.ts', code: TEST_CODE },
  workflow: { title: 'The gate: deploy needs e2e', file: '.github/workflows/e2e.yml', code: WORKFLOW_CODE },
  regression: { title: 'The regression: a renamed field', file: 'src/catalogue.ts', code: REGRESSION_CODE },
};

export function App() {
  return (
    <PlaygroundShell episode={EPISODE}>
      <GateDemo />
    </PlaygroundShell>
  );
}

function GateDemo() {
  const regression = useRegression();
  const [gate, setGate] = useState<Gate>('idle');
  const [steps, setSteps] = useState<StepResult[]>([]);
  const [view, setView] = useState<View>('test');
  const shopRef = useRef<HTMLDivElement>(null);

  const run = async () => {
    if (!shopRef.current) return;
    setGate('running'); setSteps([]);
    const ok = await runJourney(shopRef.current, setSteps);
    setGate(ok ? 'passed' : 'failed');
  };
  const toggle = (on: boolean) => {
    setRegression(on); setGate('idle'); setSteps([]);
    setView(on ? 'regression' : 'test');
    timeline.reset(on ? 'Release with the regression' : 'Release without the regression');
  };
  const failed = steps.find((s) => !s.ok);

  return (
    <div className="demo">
      <section className="demo-card" data-stage="try">
        <div className="demo-head">
          <span className="stage-tag">1 · Try it</span>
          <div className="seg" role="group" aria-label="Release">
            <button className="seg-good" aria-pressed={!regression} onClick={() => toggle(false)}>Good release</button>
            <button aria-pressed={regression} onClick={() => toggle(true)}>Ship the regression<span className="seg-key"> · inStock renamed</span></button>
          </div>
        </div>
        <div className="demo-body split">
          <div ref={shopRef}><RouterProvider router={router} /></div>
          <aside className="pipeline" aria-label="CI pipeline">
            <h3 className="panel-title">CI pipeline</h3>
            <ol className="stages">
              <li className="stage ok"><b>Build</b><span>tsc + vite build</span><i>passed</i></li>
              <li className={`stage ${gate === 'passed' ? 'ok' : gate === 'failed' ? 'bad' : gate === 'running' ? 'run' : ''}`}>
                <b>E2E journey</b><span>browse → cart → checkout</span>
                <i>{gate === 'idle' ? 'waiting' : gate === 'running' ? 'running…' : gate}</i>
              </li>
              <li className={`stage ${gate === 'passed' ? 'ok' : gate === 'failed' ? 'bad' : ''}`}>
                <b>Deploy</b><span>needs: e2e</span>
                <i>{gate === 'passed' ? 'deployed' : gate === 'failed' ? 'refused' : 'waiting'}</i>
              </li>
            </ol>
            <button className="btn btn-primary btn-gate" disabled={gate === 'running'} onClick={() => void run()}>Run the CI gate</button>
            {gate === 'failed' && failed && <p className="gate-msg tag-bad" role="alert">Deploy refused. {failed.label}: {failed.error}</p>}
            {gate === 'passed' && <p className="gate-msg tag-ok">All {steps.length} steps passed. Deploy allowed.</p>}
            <p className="gate-note">This runner mirrors the Playwright test inside the page. The real gate is <code>npx playwright test</code>, locally or in CI: Playwright's browsers can't run inside StackBlitz.</p>
          </aside>
        </div>
        <div className="views" role="group" aria-label="Show code">
          {(['test', 'workflow', 'regression'] as View[]).map((v) => (
            <button key={v} className="btn view-btn" aria-pressed={view === v} onClick={() => setView(v)}>{v === 'test' ? 'The test' : v === 'workflow' ? 'The workflow' : 'The regression'}</button>
          ))}
        </div>
        <p className="demo-note">
          {regression
            ? 'A backend refactor renamed inStock to available. The build still passes and the type checker can\'t see API responses, but every "Add to cart" button is now disabled. Run the gate: the journey times out on that button and the deploy job never starts.'
            : 'A Playwright journey walks the shop the way a shopper does: open a product, add it to the cart, check out. In CI the deploy job needs this job, so a failed journey means no deploy. Run the gate, then ship the regression and run it again.'}
        </p>
      </section>

      <RequestTimeline title="Journey timeline" minScaleMs={3000} />
      <CodePeek title={CODE[view].title} file={CODE[view].file} code={CODE[view].code} />
    </div>
  );
}
