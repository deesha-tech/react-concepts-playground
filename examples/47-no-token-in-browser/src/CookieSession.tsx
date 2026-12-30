import { useState } from 'react';
import { timeline } from './shell/timeline';
import { CSRF_COOKIE, loginWithCookie, logout, ordersWithCookie, readCookie, saveAddress } from './mockServer';

// PATTERN: the server sets an httpOnly session cookie (scripts can't read it) and a readable CSRF token.
// Reads send the cookie automatically. Writes also echo the CSRF token in a header,
// which a form on another site can't do.
export function CookieSession() {
  const [result, setResult] = useState('');
  const show = (p: Promise<string>) => p.then(setResult, (e: Error & { status?: number }) => setResult(`Refused by the server: ${e.status ?? ''} ${e.message}`));

  const signIn = () => {
    timeline.reset('Sign in (httpOnly cookie)');
    show(loginWithCookie().then((r) => `Signed in as ${r.user}. No token in the response body.`));
  };
  // In a real app: fetch('/api/orders', { credentials: 'include' }). The browser attaches the cookie.
  const loadOrders = () => show(ordersWithCookie().then((list) => list.map((o) => `${o.id} · ${o.item}`).join('  ·  ')));
  // Writes: echo the CSRF token from the readable cookie in a header.
  const save = () => show(saveAddress({ 'X-CSRF-Token': readCookie(CSRF_COOKIE) ?? '' }).then(() => 'Address saved (CSRF token matched).'));
  // A hidden form on another site: the browser may attach the cookie, but the site can't read or send the token.
  const forged = () => show(saveAddress({}, 'other-site').then(() => 'Saved?!'));

  return (
    <div className="actions">
      <button className="btn btn-primary btn-signin" onClick={signIn}>Sign in</button>
      <button className="btn" onClick={loadOrders}>Load my orders</button>
      <button className="btn btn-save" onClick={save}>Save address</button>
      <button className="btn btn-forged" onClick={forged}>Forged form from another site</button>
      <button className="btn" onClick={() => { logout(); setResult(''); timeline.reset('Signed out'); }}>Sign out</button>
      {result && <p className={`result${result.startsWith('Refused') ? ' tag-bad' : ''}`}>{result}</p>}
    </div>
  );
}
