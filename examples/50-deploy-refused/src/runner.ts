// A tiny in-browser stand-in for the Playwright journey, so you can watch the gate work in StackBlitz,
// where Playwright's browsers can't run. It follows the same steps as e2e/journey.spec.ts, finds elements
// by role and visible name, waits up to 2 s for each one to be visible AND enabled, and fails like Playwright.
// The real gate is still `npx playwright test`, run locally or in CI.
import { timeline } from './shell/timeline';
import { router } from './Shop';
import { cart } from './cart';

type Role = 'link' | 'button' | 'heading';
const SELECTOR: Record<Role, string> = { link: 'a', button: 'button', heading: 'h1, h2, h3' };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function byRole(root: HTMLElement, role: Role, name: string | RegExp): HTMLElement | undefined {
  return [...root.querySelectorAll<HTMLElement>(SELECTOR[role])].find((el) => {
    const text = el.textContent?.trim() ?? '';
    return typeof name === 'string' ? text === name : name.test(text);
  });
}

async function waitFor<T>(find: () => T | undefined, what: string, ms = 2000): Promise<T> {
  const until = performance.now() + ms;
  for (;;) {
    const found = find();
    if (found) return found;
    if (performance.now() > until) throw new Error(`Timed out after ${ms / 1000} s waiting for ${what}`);
    await wait(50);
  }
}

function fill(input: HTMLInputElement, value: string) {
  // Set the value the way a user's typing would, so React sees the change.
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

export interface StepResult { label: string; ok: boolean; error?: string }

export async function runJourney(root: HTMLElement, onStep: (r: StepResult[]) => void): Promise<boolean> {
  const results: StepResult[] = [];
  const step = async (label: string, fn: () => Promise<void>) => {
    const id = timeline.start(label);
    try {
      await fn();
      await wait(120);                                         // slow enough to watch
      timeline.finish(id, 'done');
      results.push({ label, ok: true });
      onStep([...results]);
    } catch (e) {
      timeline.finish(id, 'error');
      results.push({ label, ok: false, error: (e as Error).message });
      onStep([...results]);
      throw e;
    }
  };
  const click = (role: Role, name: string | RegExp) =>
    step(`click ${role} "${String(name).replace(/^\/|\/i$/g, '')}"`, async () => {
      const el = await waitFor(() => {
        const found = byRole(root, role, name);
        return found && !(found as HTMLButtonElement).disabled ? found : undefined;
      }, `${role} "${String(name)}" to be visible and enabled`);
      el.click();
    });
  const see = (role: Role, name: string | RegExp) =>
    step(`expect ${role} "${String(name).replace(/^\/|\/i$/g, '')}"`, async () => { await waitFor(() => byRole(root, role, name), `${role} "${String(name)}" to be visible`); });
  const type = (label: string, value: string) =>
    step(`fill "${label}"`, async () => {
      const input = await waitFor(() => [...root.querySelectorAll('label')].find((l) => l.textContent?.trim().startsWith(label))?.querySelector('input') ?? undefined, `the "${label}" field`);
      fill(input, value);
    });

  timeline.reset('CI gate: e2e journey');
  try {
    await step('goto "/"', async () => { cart.clear(); await router.navigate('/'); });
    await click('link', /cotton kurta/i);
    await see('heading', /cotton kurta/i);
    await click('button', 'Add to cart');
    await see('link', 'Cart (1)');
    await click('link', 'Cart (1)');
    await click('button', 'Checkout');
    await type('Full name', 'Asha Rao');
    await type('Email', 'asha@example.com');
    await type('PIN code', '560001');
    await click('button', 'Place order');
    await see('heading', 'Order confirmed');
    timeline.mark('✓ journey passed → deploy allowed');
    return true;
  } catch {
    timeline.mark('✗ journey failed → deploy refused');
    return false;
  }
}
