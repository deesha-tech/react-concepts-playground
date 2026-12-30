// The deliberate regression, as a switch. Off by default.
//   • In the browser: the "Ship the regression" toggle in the demo.
//   • For Playwright: VITE_REGRESSION=true (npm run test:e2e:regression sets it for you).
import { useSyncExternalStore } from 'react';

let regression = import.meta.env.VITE_REGRESSION === 'true';
const listeners = new Set<() => void>();

export function setRegression(on: boolean) { regression = on; listeners.forEach((l) => l()); }
export const hasRegression = () => regression;
export function useRegression() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => regression);
}
