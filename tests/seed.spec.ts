import { test, expect } from 'playwright/test';

test.describe('Service smoke: SauceDemo login seed', () => {
  test('SEED-LOGIN @smoke [covers TC-LOGIN-001]: public demo user can see the product catalog', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('username')).toBeVisible();
    await expect(page.getByTestId('password')).toBeVisible();
    await expect(page.getByTestId('login-button')).toBeVisible();
    await expect(page.getByTestId('username')).toBeEnabled();
    await expect(page.getByTestId('password')).toBeEnabled();
    await expect(page.getByTestId('login-button')).toBeEnabled();
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill('secret_sauce');
    await expect(page.getByTestId('username')).toHaveValue('standard_user');
    await expect(page.getByTestId('password')).toHaveValue('secret_sauce');
    await page.getByTestId('login-button').click();

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByTestId('title')).toHaveText('Products');
    await expect(page.getByTestId('inventory-list')).toBeVisible();
    await expect(page.getByTestId('inventory-item').first()).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
  });
});
