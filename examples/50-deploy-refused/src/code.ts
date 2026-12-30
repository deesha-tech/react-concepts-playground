// The key lines shown under the demo. Lines starting with "!" are highlighted.
export const TEST_CODE = `
test('a shopper can browse, add to cart and check out', async ({ page }) => {
  await page.goto('/');
  await shop.getByRole('link', { name: /cotton kurta/i }).click();
!  await shop.getByRole('button', { name: 'Add to cart' }).click(); // waits until enabled
!  await expect(shop.getByRole('link', { name: 'Cart (1)' })).toBeVisible();
  await shop.getByRole('link', { name: 'Cart (1)' }).click();
  await shop.getByRole('button', { name: 'Checkout' }).click();
  await shop.getByLabel('Full name').fill('Asha Rao');
  await shop.getByRole('button', { name: 'Place order' }).click();
!  await expect(shop.getByRole('heading', { name: 'Order confirmed' })).toBeVisible();
});
`;

export const WORKFLOW_CODE = `
jobs:
  e2e:
    steps:
      - run: npm ci
      - run: npx playwright install --with-deps chromium
!      - run: npx playwright test       # a failed step fails the job
  deploy:
!    needs: e2e                         # no green journey, no deploy
    if: github.ref == 'refs/heads/main'
`;

export const REGRESSION_CODE = `
// The API, after a backend refactor:
!{ id: 1, title: 'Cotton kurta', available: true }   // was: inStock: true

// The page, unchanged. TypeScript can't check a JSON response:
!<button disabled={!product.inStock}>Add to cart</button>  // undefined → disabled

// tsc passes, vite build passes. Only a test that clicks the button notices.
`;
