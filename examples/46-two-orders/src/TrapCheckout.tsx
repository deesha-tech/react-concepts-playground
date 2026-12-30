import { useState } from 'react';
import { timeline } from './shell/timeline';
import { SLOW_MS, mockFetch, withTimeout } from './server';
import { SUMMARY, TOTAL } from './cart';

// TRAP: every click is a brand-new order. Nothing tells the server two requests are the same attempt.
export function TrapCheckout() {
  const [message, setMessage] = useState('');

  const placeOrder = async () => {
    const res = await mockFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },   // no Idempotency-Key
      body: JSON.stringify({ summary: SUMMARY, total: TOTAL }),
    });
    setMessage(`Order ${res.order.id} placed`);
  };

  const doubleClick = () => {
    timeline.reset('Double-click on "Place order"');
    void placeOrder();
    setTimeout(() => void placeOrder(), 90);
  };

  const slowRetry = async () => {
    timeline.reset('Slow network: the client gives up after 1 s and retries');
    const send = () => mockFetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ summary: SUMMARY, total: TOTAL }) }, { ms: SLOW_MS });
    try {
      const res = await withTimeout(send(), 1000);
      setMessage(`Order ${res.order.id} placed`);
    } catch {
      timeline.mark('timeout → retry');                     // the first request is still running on the server
      const res = await send();
      setMessage(`Order ${res.order.id} placed`);
    }
  };

  return (
    <div className="checkout">
      {/* Never disabled: click it twice and it posts twice. */}
      <button className="btn btn-primary btn-order" onClick={() => { timeline.reset('Click "Place order"'); void placeOrder(); }}>Place order</button>
      <div className="sim">
        <button className="btn btn-double" onClick={doubleClick}>Simulate a double-click</button>
        <button className="btn btn-retry" onClick={() => void slowRetry()}>Simulate a timeout + retry</button>
      </div>
      {message && <p className="checkout-msg">{message}</p>}
    </div>
  );
}
