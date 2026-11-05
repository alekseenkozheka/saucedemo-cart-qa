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
    await expect(page.getByTestId('username')).toHaveValue('standard_user');
    await expect(page.getByTestId('password')).toHaveValue('wrong_password');
    await page.getByTestId('login-button').click();

    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page.getByRole('alert')).toHaveText(
      'Epic sadface: Username and password do not match any user in this service',
    );
    await expect(page.getByTestId('inventory-list')).toHaveCount(0);
  });

  test('TC-CATALOG-002: products can be sorted using every available mode', async ({ page }) => {
    await loginAsStandardUser(page);

    const sort = page.getByTestId('product-sort-container');
    const names = page.getByTestId('inventory-item-name');
    const prices = page.getByTestId('inventory-item-price');
    const readNames = async () => (await names.allTextContents()).map((name) => name.trim());
    const readPrices = async () => (
      await prices.allTextContents()
    ).map((price) => Number(price.replace('$', '')));
    const initialNames = await readNames();
    const expectedProductSet = [...initialNames].sort();
    const expectSameProducts = async () => {
      expect([...(await readNames())].sort()).toEqual(expectedProductSet);
    };

    await sort.selectOption('az');
    expect(await readNames()).toEqual([...initialNames].sort((left, right) => left.localeCompare(right)));
    await expectSameProducts();

    await sort.selectOption('za');
    expect(await readNames()).toEqual([...initialNames].sort((left, right) => right.localeCompare(left)));
    await expectSameProducts();

    await sort.selectOption('lohi');
    const lowToHigh = await readPrices();
    expect(lowToHigh).toEqual([...lowToHigh].sort((left, right) => left - right));
    await expectSameProducts();

    await sort.selectOption('hilo');
    const highToLow = await readPrices();
    expect(highToLow).toEqual([...highToLow].sort((left, right) => right - left));
    await expectSameProducts();
  });

  test('TC-CHECKOUT-001: checkout validates all three required information fields', async ({ page }) => {
    await loginAsStandardUser(page);

    await page
      .getByTestId('inventory-item')
      .first()
      .getByRole('button', { name: 'Add to cart', exact: true })
      .click();
    await page.getByTestId('shopping-cart-link').click();
    await page.getByTestId('checkout').click();
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(page.getByTestId('firstName')).toBeVisible();
    await expect(page.getByTestId('lastName')).toBeVisible();
    await expect(page.getByTestId('postalCode')).toBeVisible();
    await expect(page.getByTestId('cancel')).toBeVisible();
    await expect(page.getByTestId('continue')).toBeVisible();

    await page.getByTestId('continue').click();

    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(page.getByRole('alert')).toHaveText('Error: First Name is required');

    await page.getByTestId('firstName').fill('QA');
    await page.getByTestId('continue').click();
    await expect(page.getByRole('alert')).toHaveText('Error: Last Name is required');

    await page.getByTestId('lastName').fill('Student');
    await page.getByTestId('continue').click();
    await expect(page.getByRole('alert')).toHaveText('Error: Postal Code is required');
  });

  test('TC-CHECKOUT-002: standard user can complete checkout for one product', async ({ page }) => {
    await loginAsStandardUser(page);

    const product = page.getByTestId('inventory-item').first();
    const expectedName = (await product.getByTestId('inventory-item-name').innerText()).trim();
    const expectedPrice = (await product.getByTestId('inventory-item-price').innerText()).trim();

    await product.getByRole('button', { name: 'Add to cart', exact: true }).click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
    await page.getByTestId('shopping-cart-link').click();
    await page.getByTestId('checkout').click();
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
    await page.getByTestId('firstName').fill('QA');
    await page.getByTestId('lastName').fill('Student');
    await page.getByTestId('postalCode').fill('10115');
    await page.getByTestId('continue').click();

    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
    await expect(page.getByTestId('inventory-item-name')).toHaveText(expectedName);
    await expect(page.getByTestId('inventory-item-price')).toHaveText(expectedPrice);
    await expect(page.getByTestId('item-quantity')).toHaveText('1');
    await expect(page.getByTestId('payment-info-label')).toBeVisible();
    await expect(page.getByTestId('payment-info-value')).toBeVisible();
    await expect(page.getByTestId('shipping-info-label')).toBeVisible();
    await expect(page.getByTestId('shipping-info-value')).toBeVisible();
    await expect(page.getByTestId('subtotal-label')).toContainText(expectedPrice);
    await expect(page.getByTestId('tax-label')).toBeVisible();
    await expect(page.getByTestId('total-label')).toBeVisible();

    await page.getByTestId('finish').click();

    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
    await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Back Home', exact: true })).toBeVisible();
  });
});

