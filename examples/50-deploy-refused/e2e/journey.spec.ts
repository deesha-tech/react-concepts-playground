import { expect, test } from '@playwright/test';

// The journey that must work before anything ships: browse → product → add to cart → checkout.
// It uses roles and labels, the way a shopper (or a screen reader) finds things, not CSS classes.

test.beforeEach(async ({ page }) => {
  // Skip the playground's guided tour and challenge drawer, so they don't cover the shop.
  await page.addInitScript(() => {
    localStorage.setItem('pg-tour-done:50-deploy-refused', '1');
    localStorage.setItem('pg-drawer-shown:50-deploy-refused', '1');
  });
});

test('a shopper can browse, add to cart and check out', async ({ page }) => {
  await page.goto('/');
  const shop = page.getByTestId('shop');

  // Browse
  await shop.getByRole('link', { name: /cotton kurta/i }).click();
  await expect(shop.getByRole('heading', { name: /cotton kurta/i })).toBeVisible();

  // Add to cart: if the button is missing or disabled, this click times out and the gate fails
  await shop.getByRole('button', { name: 'Add to cart' }).click();
  await expect(shop.getByRole('link', { name: 'Cart (1)' })).toBeVisible();

  // Checkout
  await shop.getByRole('link', { name: 'Cart (1)' }).click();
  await shop.getByRole('button', { name: 'Checkout' }).click();
  await shop.getByLabel('Full name').fill('Asha Rao');
  await shop.getByLabel('Email').fill('asha@example.com');
  await shop.getByLabel('PIN code').fill('560001');
  await shop.getByRole('button', { name: 'Place order' }).click();

  await expect(shop.getByRole('heading', { name: 'Order confirmed' })).toBeVisible();
});
