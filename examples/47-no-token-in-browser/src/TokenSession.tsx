import { useState } from 'react';
import { timeline } from './shell/timeline';
import { changed, loginForToken, logout, ordersWithBearer, TOKEN_KEY } from './mockServer';

// TRAP: the token comes back in the response body and lives in localStorage,
// where every script on the page can read it.
export function TokenSession() {
  const [orders, setOrders] = useState<string>('');

  const signIn = async () => {
    timeline.reset('Sign in (token in localStorage)');
    const { token } = await loginForToken();
    localStorage.setItem(TOKEN_KEY, token);                    // readable by ANY script on this page
    changed();
  };
  const loadOrders = async () => {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const list = await ordersWithBearer(token);              // Authorization: Bearer <token>
      setOrders(list.map((o) => `${o.id} · ${o.item}`).join('  ·  '));
    } catch (e) { setOrders((e as Error).message); }
  };

  return (
    <div className="actions">
      <button className="btn btn-primary btn-signin" onClick={() => void signIn()}>Sign in</button>
      <button className="btn" onClick={() => void loadOrders()}>Load my orders</button>
      <button className="btn" onClick={() => { logout(); setOrders(''); timeline.reset('Signed out'); }}>Sign out</button>
      {orders && <p className="result">{orders}</p>}
    </div>
  );
}
