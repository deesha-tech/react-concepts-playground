import { useState } from 'react';
import { PlaygroundShell } from './shell/PlaygroundShell';
import { RequestTimeline } from './shell/RequestTimeline';
import { CodePeek } from './shell/CodePeek';
import { timeline } from './shell/timeline';
import { EPISODE } from './episode';
import { resetServer, useServer } from './server';
import { CART, TOTAL, inr } from './cart';
import { TrapCheckout } from './TrapCheckout';
import { IdempotentCheckout } from './IdempotentCheckout';
import { PATTERN_CODE, TRAP_CODE } from './code';
import './demo.css';

type Mode = 'trap' | 'pattern';

const NOTE: Record<Mode, string> = {
  trap: 'Each click sends a new POST /orders, and the server has no way to know two of them are the same checkout. A double-click, or a retry after a timeout, charges the customer twice. Watch the server\'s orders list.',
  pattern: 'The checkout creates one Idempotency-Key when it opens and sends it with every try. The server saves the key with the order: a repeat with the same key, even one that arrives while the first is still running, gets the same order back. The button is disabled while the request is pending, and the key covers what the button can\'t.',
};
const CODE: Record<Mode, { title: string; file: string; code: string }> = {
  trap: { title: 'Trap: every request is a new order', file: 'src/TrapCheckout.tsx', code: TRAP_CODE },
  pattern: { title: 'Pattern: one idempotency key per checkout attempt', file: 'src/IdempotentCheckout.tsx', code: PATTERN_CODE },
};

export function App() {
  return (
    <PlaygroundShell episode={EPISODE}>
      <OrderDemo />
    </PlaygroundShell>
  );
}

function OrderDemo() {
  const [mode, setMode] = useState<Mode>('trap');
  const switchMode = (next: Mode) => {
    timeline.reset(`Switched to ${next === 'trap' ? 'Trap' : 'Pattern'}`);
    resetServer();
    setMode(next);
  };
  return (
    <div className="demo">
      <section className="demo-card" data-stage="try">
        <div className="demo-head">
          <span className="stage-tag">1 · Try it</span>
          <div className="seg" role="group" aria-label="Version">
            <button aria-pressed={mode === 'trap'} onClick={() => switchMode('trap')}>Trap<span className="seg-key"> · no key</span></button>
            <button className="seg-good" aria-pressed={mode === 'pattern'} onClick={() => switchMode('pattern')}>Pattern<span className="seg-key"> · idempotency key</span></button>
          </div>
        </div>
        <div className="demo-body split">
          <div>
            <h3 className="panel-title">Your basket</h3>
            <ul className="basket">
              {CART.map((l) => <li key={l.title}><span>{l.qty} × {l.title}</span><span>{inr.format(l.qty * l.price)}</span></li>)}
              <li className="basket-total"><span>Total</span><span>{inr.format(TOTAL)}</span></li>
            </ul>
            {mode === 'trap' ? <TrapCheckout key="trap" /> : <IdempotentCheckout key="pattern" />}
          </div>
          <ServerPanel />
        </div>
        <p className="demo-note">{NOTE[mode]}</p>
      </section>

      <RequestTimeline minScaleMs={2400} />
      <CodePeek title={CODE[mode].title} file={CODE[mode].file} code={CODE[mode].code} />
    </div>
  );
}

function ServerPanel() {
  const { orders, replays } = useServer();
  const charged = orders.reduce((sum, o) => sum + o.total, 0);
  const duplicated = orders.filter((o) => !o.key).length > 1;   // keyless orders for the same basket: a double charge
  return (
    <aside className="server" aria-label="Server: orders">
      <div className="server-head">
        <h3 className="panel-title">Server · orders table</h3>
        <button className="link" onClick={() => { resetServer(); timeline.reset('Server reset'); }}>Reset</button>
      </div>
      {orders.length === 0 ? <p className="muted server-empty">No orders yet.</p> : (
        <table className="orders">
          <thead><tr><th scope="col">Order</th><th scope="col">Idempotency-Key</th><th scope="col">Total</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}><td>{o.id}</td><td><code>{o.key ? `${o.key.slice(0, 8)}…` : 'none'}</code></td><td>{inr.format(o.total)}</td></tr>
            ))}
          </tbody>
        </table>
      )}
      <p className={`server-sum ${duplicated ? 'tag-bad' : orders.length ? 'tag-ok' : ''}`}>
        {orders.length} order{orders.length === 1 ? '' : 's'} · customer charged {inr.format(charged)}
      </p>
      {replays > 0 && <p className="server-replay">{replays} repeat request{replays === 1 ? '' : 's'} answered with the existing order</p>}
    </aside>
  );
}
