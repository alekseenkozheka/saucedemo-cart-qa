const { test, expect } = require('playwright/test');

async function loginAsStandardUser(page) {
  await page.goto('/');
  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('login-button').click();
  await expect(page).toHaveURL(/\/inventory\.html$/);
  await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
}

test.describe('SauceDemo user journeys', () => {
  test('TC-LOGIN-002: invalid password keeps the user on the login page', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill('wrong_password');
    await page.getByTestId('login-button').click();

    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page.getByRole('alert')).toHaveText(
      'Epic sadface: Username and password do not match any user in this service',
    );
    await expect(page.getByTestId('inventory-list')).toHaveCount(0);
  });

  test('TC-CATALOG-002: products can be sorted by price from low to high', async ({ page }) => {
    await loginAsStandardUser(page);

    await page.getByTestId('product-sort-container').selectOption('lohi');
    await expect(page.getByTestId('product-sort-container')).toHaveValue('lohi');

    const displayedPrices = await page.getByTestId('inventory-item-price').allTextContents();
    const numericPrices = displayedPrices.map((price) => Number(price.replace('$', '')));
    const sortedPrices = [...numericPrices].sort((left, right) => left - right);

    expect(numericPrices.length).toBeGreaterThan(1);
    expect(numericPrices).toEqual(sortedPrices);
  });

  test('TC-CHECKOUT-001: checkout requires the first name', async ({ page }) => {
    await loginAsStandardUser(page);

    await page
      .getByTestId('inventory-item')
      .first()
      .getByRole('button', { name: 'Add to cart', exact: true })
      .click();
    await page.getByTestId('shopping-cart-link').click();
    await page.getByTestId('checkout').click();
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);

    await page.getByTestId('continue').click();

    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(page.getByRole('alert')).toHaveText('Error: First Name is required');
  });

  test('TC-CHECKOUT-002: standard user can complete checkout for one product', async ({ page }) => {
    await loginAsStandardUser(page);

    const product = page.getByTestId('inventory-item').first();
    const expectedName = (await product.getByTestId('inventory-item-name').innerText()).trim();
    const expectedPrice = (await product.getByTestId('inventory-item-price').innerText()).trim();

    await product.getByRole('button', { name: 'Add to cart', exact: true }).click();
    await page.getByTestId('shopping-cart-link').click();
    await page.getByTestId('checkout').click();
    await page.getByTestId('firstName').fill('QA');
    await page.getByTestId('lastName').fill('Student');
    await page.getByTestId('postalCode').fill('10115');
    await page.getByTestId('continue').click();

    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
    await expect(page.getByTestId('inventory-item-name')).toHaveText(expectedName);
    await expect(page.getByTestId('inventory-item-price')).toHaveText(expectedPrice);
    await expect(page.getByTestId('subtotal-label')).toContainText(expectedPrice);

    await page.getByTestId('finish').click();

    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
    await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Back Home', exact: true })).toBeVisible();
  });
});

