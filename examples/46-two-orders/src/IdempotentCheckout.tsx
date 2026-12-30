import { useState } from 'react';
import { timeline } from './shell/timeline';
import { NORMAL_MS, SLOW_MS, mockFetch, withTimeout, type Order } from './server';
import { SUMMARY, TOTAL } from './cart';

/** A random, unguessable key. crypto.randomUUID() where available (any https page or localhost). */
function newKey(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
}

// PATTERN: one key per checkout attempt, sent with every try. The server turns repeats into the same order.
export function IdempotentCheckout() {
  const [key, setKey] = useState(newKey);                    // made ONCE, when the checkout opens
  const [pending, setPending] = useState(false);
  const [placed, setPlaced] = useState<{ order: Order; replayed: boolean } | null>(null);

  const send = (ms: number) =>
    mockFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },   // same key on every retry
      body: JSON.stringify({ summary: SUMMARY, total: TOTAL }),
    }, { ms });

  const placeOrder = async (ms = NORMAL_MS) => {
    setPending(true);                                          // the button is disabled until we hear back
    try {
      let res;
      try {
        res = await withTimeout(send(ms), 1000);
      } catch {
        timeline.mark('timeout → retry with the SAME key');
        res = await send(ms);                                  // safe: the server recognises the key
      }
      setPlaced({ order: res.order, replayed: res.replayed });
    } finally {
      setPending(false);
    }
  };

  const doubleClick = () => {
    timeline.reset('Two requests at once, the same key');
    void placeOrder();
    setTimeout(() => void placeOrder(), 90);                   // calls past the disabled button, like a retry library might
  };

  const newCheckout = () => { setKey(newKey()); setPlaced(null); timeline.reset('New checkout: a new key'); };

  return (
    <div className="checkout">
      <button className="btn btn-primary btn-order" disabled={pending || placed !== null} onClick={() => { timeline.reset('Click "Place order"'); void placeOrder(); }}>
        {pending ? 'Placing order…' : placed ? 'Order placed' : 'Place order'}
      </button>
      <div className="sim">
        <button className="btn btn-double" disabled={placed !== null} onClick={doubleClick}>Simulate a double-click</button>
        <button className="btn btn-retry" disabled={pending || placed !== null} onClick={() => { timeline.reset('Slow network: the client gives up after 1 s and retries'); void placeOrder(SLOW_MS); }}>Simulate a timeout + retry</button>
      </div>
      <p className="key-line">Idempotency-Key <code>{key}</code></p>
      {placed && (
        <p className="checkout-msg">
          Order {placed.order.id} placed{placed.replayed && ' (a retry got the same order back)'} · <button className="link" onClick={newCheckout}>Start a new checkout</button>
        </p>
      )}
    </div>
  );
}
