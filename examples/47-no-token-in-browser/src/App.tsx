import { useState } from 'react';
import { PlaygroundShell } from './shell/PlaygroundShell';
import { RequestTimeline } from './shell/RequestTimeline';
import { CodePeek } from './shell/CodePeek';
import { timeline } from './shell/timeline';
import { EPISODE } from './episode';
import { logout } from './mockServer';
import { TokenSession } from './TokenSession';
import { CookieSession } from './CookieSession';
import { StoragePanels } from './StoragePanels';
import { InjectedScript } from './InjectedScript';
import { PATTERN_CODE, TRAP_CODE } from './code';
import './demo.css';

type Mode = 'trap' | 'pattern';

const NOTE: Record<Mode, string> = {
  trap: 'The login response puts the token in the body and the app saves it in localStorage. Any script running on the page can read it with one line and send it anywhere. A stolen token works from the attacker\'s machine until it expires.',
  pattern: 'The server sets the session in an httpOnly cookie: the browser stores it and attaches it to requests, but no script can read it. Writes also send a CSRF token in a header, which a form on another site can\'t do. Honest limits: an injected script still runs as the user while the page is open, so you fix XSS too.',
};
const CODE: Record<Mode, { title: string; file: string; code: string }> = {
  trap: { title: 'Trap: the token in localStorage', file: 'src/TokenSession.tsx', code: TRAP_CODE },
  pattern: { title: 'Pattern: httpOnly session cookie + CSRF token', file: 'src/CookieSession.tsx', code: PATTERN_CODE },
};

logout();                                                    // every visit starts signed out

export function App() {
  return (
    <PlaygroundShell episode={EPISODE}>
      <SessionDemo />
    </PlaygroundShell>
  );
}

function SessionDemo() {
  const [mode, setMode] = useState<Mode>('trap');
  const switchMode = (next: Mode) => {
    logout();
    timeline.reset(`Switched to ${next === 'trap' ? 'Trap' : 'Pattern'} (signed out)`);
    setMode(next);
  };
  return (
    <div className="demo">
      <section className="demo-card" data-stage="try">
        <div className="demo-head">
          <span className="stage-tag">1 · Try it</span>
          <div className="seg" role="group" aria-label="Version">
            <button aria-pressed={mode === 'trap'} onClick={() => switchMode('trap')}>Trap<span className="seg-key"> · token in localStorage</span></button>
            <button className="seg-good" aria-pressed={mode === 'pattern'} onClick={() => switchMode('pattern')}>Pattern<span className="seg-key"> · httpOnly cookie</span></button>
          </div>
        </div>
        <div className="demo-body">
          {mode === 'trap' ? <TokenSession key="trap" /> : <CookieSession key="pattern" />}
          <StoragePanels />
          <InjectedScript key={`script-${mode}`} />
          <p className="honest"><b>What this demo can and can't show.</b> It runs only in your browser, so the server and the httpOnly cookie are simulated: page JavaScript can't create a real httpOnly cookie, only a server's <code>Set-Cookie</code> header can. The <code>localStorage</code> and <code>document.cookie</code> readouts, and the injected script's reads, are real.</p>
        </div>
        <p className="demo-note">{NOTE[mode]}</p>
      </section>

      <RequestTimeline minScaleMs={2000} />
      <CodePeek title={CODE[mode].title} file={CODE[mode].file} code={CODE[mode].code} />
    </div>
  );
}
