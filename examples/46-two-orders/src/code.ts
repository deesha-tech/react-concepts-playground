// The key lines shown under the demo. Lines starting with "!" are highlighted.
export const TRAP_CODE = `
<button onClick={placeOrder}>Place order</button>   // never disabled

async function placeOrder() {
!  await fetch('/api/orders', {                       // click twice = two orders
    method: 'POST',
!    headers: { 'Content-Type': 'application/json' }, // nothing links the two requests
    body: JSON.stringify(cart),
  });
}
`;

export const PATTERN_CODE = `
!const [key] = useState(() => crypto.randomUUID()); // ONCE per checkout attempt

async function placeOrder() {
!  setPending(true);                                  // <button disabled={pending}>
  await fetch('/api/orders', {
    method: 'POST',
!    headers: { 'Idempotency-Key': key },             // the same key on every retry
    body: JSON.stringify(cart),
  });
}

// Server: seen this key? Return the order it already created.
!if (byKey.has(key)) return byKey.get(key);
`;
