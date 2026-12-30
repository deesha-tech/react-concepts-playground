import { useSyncExternalStore } from 'react';
import type { Product } from './catalogue';

let lines: Product[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const cart = {
  add(p: Product) { lines = [...lines, p]; emit(); },
  clear() { lines = []; emit(); },
};
export function useCart() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => lines);
}
