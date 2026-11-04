import { test, expect } from 'playwright/test';

test.describe('Service smoke: SauceDemo login seed', () => {
  test('SEED-LOGIN @smoke: public demo user can see the product catalog', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('login-button').click();

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByTestId('title')).toHaveText('Products');
    await expect(page.getByTestId('inventory-list')).toBeVisible();
    await expect(page.getByTestId('inventory-item').first()).toBeVisible();
  });
});
