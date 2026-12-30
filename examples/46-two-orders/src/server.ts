// A tiny mock order server that runs in the browser, drawn on the request timeline.
// It behaves like a real API that supports idempotency keys (the way payment APIs do):
// the first request with a key creates the order; any repeat with the same key gets the SAME order back.
import { useSyncExternalStore } from 'react';
import { timeline } from './shell/timeline';

export interface Order { id: string; summary: string; total: number; key: string | null; createdAt: number }
export interface OrderResponse { status: 201 | 200; order: Order; replayed: boolean }

export const NORMAL_MS = 700;                              // a normal day: the order is saved in 0.7 s
export const SLOW_MS = 1600;                               // a slow day: longer than the client's 1 s timeout
let orders: Order[] = [];
let replays = 0;
let nextNumber = 1041;
const byKey = new Map<string, Promise<Order>>();         // key → the order it created (or is creating)
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Stands in for fetch('/api/orders', { method: 'POST', headers, body }).
 * Reads the Idempotency-Key header exactly as a server would.
 */
export async function mockFetch(url: string, init: { method: 'POST'; headers: Record<string, string>; body: string }, opts: { ms?: number } = {}): Promise<OrderResponse> {
  const key = init.headers['Idempotency-Key'] ?? null;
  const body = JSON.parse(init.body) as { summary: string; total: number };
  const label = `${init.method} ${url} ${key ? `· key ${key.slice(0, 8)}` : '· no key'}`;

  const existing = key ? byKey.get(key) : undefined;
  if (existing) {
    // Seen this key before (even if the first request is still running): wait for it, return the same order.
    const id = timeline.start(`${label} → replay`);
    const order = await existing;
    replays += 1; emit();
    timeline.finish(id, 'done');
    return { status: 200, order, replayed: true };
  }

  const id = timeline.start(label);
  const creating = wait(opts.ms ?? NORMAL_MS).then(() => {
    const order: Order = { id: `SC-${nextNumber++}`, summary: body.summary, total: body.total, key, createdAt: Date.now() };
    orders = [...orders, order]; emit();
    return order;
  });
  if (key) byKey.set(key, creating);
  const order = await creating;
  timeline.finish(id, 'done');
  return { status: 201, order, replayed: false };
}

export function resetServer() { orders = []; replays = 0; byKey.clear(); emit(); }

/** The server's view, for the "Server: orders" panel. */
export function useServer() {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => snapshot(),
  );
}
let last = { orders, replays };
function snapshot() {
  if (last.orders !== orders || last.replays !== replays) last = { orders, replays };
  return last;
}

/** Gives up after `ms`, like a client with a timeout. The server keeps working on the request regardless. */
export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([promise, wait(ms).then(() => { throw new Error('timeout'); })]);
}
