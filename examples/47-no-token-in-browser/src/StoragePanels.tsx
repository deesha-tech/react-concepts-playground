import { jarCookies, useStorageVersion, TOKEN_KEY } from './mockServer';

/** Left: what JavaScript on this page can read (real). Right: what the browser stores (simulated jar). */
export function StoragePanels() {
  useStorageVersion();                                         // re-render after any login, logout or script
  const token = localStorage.getItem(TOKEN_KEY);
  const visible = document.cookie.split('; ').filter((c) => c.startsWith('sc_'));
  const stored = jarCookies();
  return (
    <div className="panels">
      <section className="panel panel-js" aria-label="What JavaScript can see">
        <h3 className="panel-title">What page JavaScript can read <span className="real">real</span></h3>
        <p className="kv"><code>localStorage.getItem('{TOKEN_KEY}')</code><b className={token ? 'tag-bad' : ''}>{token ? `"${token.slice(0, 22)}…"` : 'null'}</b></p>
        <p className="kv"><code>document.cookie</code><b>{visible.length ? visible.map((c) => c.length > 22 ? c.slice(0, 22) + '…' : c).join('; ') : '""'}</b></p>
      </section>
      <section className="panel panel-jar" aria-label="What the browser stores">
        <h3 className="panel-title">What the browser stores for the site <span className="sim-tag">simulated</span></h3>
        {stored.length === 0 ? <p className="muted kv">No cookies.</p> : (
          <ul className="jar">
            {stored.map((c) => (
              <li key={c.name}><code>{c.name}</code><span>{c.httpOnly ? 'HttpOnly · ' : ''}SameSite={c.sameSite}</span>{c.httpOnly && <span className="tag-ok">hidden from scripts</span>}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
