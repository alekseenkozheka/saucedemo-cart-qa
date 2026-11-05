const { test, expect } = require('playwright/test');

async function loginAsStandardUser(page) {
  await page.goto('/');
  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('login-button').click();
  await expect(page).toHaveURL(/\/inventory\.html$/);
  await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
}

test.describe('Remaining SauceDemo regression coverage', () => {
  test('TC-LOGIN-003: standard user can log out from the catalog', async ({ page }) => {
    await loginAsStandardUser(page);

    await page.getByRole('button', { name: 'Open Menu' }).click();
    await expect(page.getByRole('button', { name: 'All Items', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Dynamic Catalog', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'About', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Logout', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reset App State', exact: true })).toBeVisible();
    await page.getByTestId('logout-sidebar-link').click();

    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page.getByTestId('username')).toBeVisible();
    await expect(page.getByTestId('password')).toBeVisible();
    await expect(page.getByTestId('login-button')).toBeVisible();
    await expect(page.getByTestId('inventory-list')).toHaveCount(0);
  });

  test('TC-CATALOG-001: every catalog card displays complete product data', async ({ page }) => {
    await loginAsStandardUser(page);

    const items = page.getByTestId('inventory-item');
    await expect(page.getByTestId('title')).toHaveText('Products');
    await expect(page.getByTestId('product-sort-container')).toBeVisible();
    await expect(items).toHaveCount(6);
    const names = [];

    for (let index = 0; index < await items.count(); index += 1) {
      const item = items.nth(index);
      const name = (await item.getByTestId('inventory-item-name').innerText()).trim();
      names.push(name);
      await expect(item.getByTestId('inventory-item-name')).toBeVisible();
      await expect(item.getByTestId('inventory-item-desc')).not.toHaveText('');
      await expect(item.getByTestId('inventory-item-price')).toHaveText(/^\$\d+\.\d{2}$/);
      await expect(item.getByRole('button', { name: 'Add to cart', exact: true })).toBeVisible();
      const image = item.locator('img');
      await expect(image).toBeVisible();
      expect(await image.evaluate((element) => element.complete && element.naturalWidth > 0)).toBe(true);
    }

    expect(new Set(names).size).toBe(names.length);
  });

  test('TC-CATALOG-003: product details match the catalog and return navigation works', async ({ page }) => {
    await loginAsStandardUser(page);

    const product = page.getByTestId('inventory-item').filter({
      has: page.getByText('Sauce Labs Backpack', { exact: true }),
    });
    const expectedName = (await product.getByTestId('inventory-item-name').innerText()).trim();
    const expectedDescription = (await product.getByTestId('inventory-item-desc').innerText()).trim();
    const expectedPrice = (await product.getByTestId('inventory-item-price').innerText()).trim();

    await product.getByTestId('inventory-item-name').click();

    await expect(page).toHaveURL(/\/inventory-item\.html\?id=\d+$/);
    await expect(page.getByTestId('back-to-products')).toBeVisible();
    await expect(page.getByTestId('inventory-item-name')).toHaveText(expectedName);
    await expect(page.getByTestId('inventory-item-desc')).toHaveText(expectedDescription);
    await expect(page.getByTestId('inventory-item-price')).toHaveText(expectedPrice);
    await expect(page.getByRole('button', { name: 'Add to cart', exact: true })).toBeVisible();

    await page.getByTestId('back-to-products').click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByText(expectedName, { exact: true })).toBeVisible();
  });

  test('TC-CART-005: selected product cannot be added twice through the catalog UI', async ({ page }) => {
    await loginAsStandardUser(page);

    const product = page.getByTestId('inventory-item').first();
    const expectedName = (await product.getByTestId('inventory-item-name').innerText()).trim();
    await product.getByRole('button', { name: 'Add to cart', exact: true }).click();

    await expect(product.getByRole('button', { name: 'Add to cart', exact: true })).toHaveCount(0);
    await expect(product.getByRole('button', { name: 'Remove', exact: true })).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');

    await page.getByTestId('shopping-cart-link').click();
    const cartItem = page.getByTestId('inventory-item').filter({
      has: page.getByText(expectedName, { exact: true }),
    });
    await expect(page.getByTestId('inventory-item')).toHaveCount(1);
    await expect(cartItem).toHaveCount(1);
    await expect(cartItem.getByTestId('item-quantity')).toHaveText('1');
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  });

  test('TC-CART-006: empty cart must not open Checkout', async ({ page }) => {
    await loginAsStandardUser(page);

    await page.getByTestId('shopping-cart-link').click();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(page.getByTestId('inventory-item')).toHaveCount(0);
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);

    await page.getByTestId('checkout').click();

    // Project-specific training requirement: the empty cart must remain blocked.
    await expect(page).toHaveURL(/\/cart\.html$/);
  });

  test('TC-CART-009: badge and product actions follow add-remove transitions', async ({ page }) => {
    await loginAsStandardUser(page);

    const products = page.getByTestId('inventory-item');
    const first = products.nth(0);
    const second = products.nth(1);

    await first.getByRole('button', { name: 'Add to cart', exact: true }).click();
    await expect(first.getByRole('button', { name: 'Remove', exact: true })).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');

    await second.getByRole('button', { name: 'Add to cart', exact: true }).click();
    await expect(second.getByRole('button', { name: 'Remove', exact: true })).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');

    await first.getByRole('button', { name: 'Remove', exact: true }).click();
    await expect(first.getByRole('button', { name: 'Add to cart', exact: true })).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');

    await second.getByRole('button', { name: 'Remove', exact: true }).click();
    await expect(second.getByRole('button', { name: 'Add to cart', exact: true })).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
  });

  test('TC-CART-010: user can open and leave an initially empty cart', async ({ page }) => {
    await loginAsStandardUser(page);

    await page.getByTestId('shopping-cart-link').click();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(page.getByTestId('title')).toHaveText('Your Cart');
    await expect(page.getByTestId('inventory-item')).toHaveCount(0);
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
    await expect(page.getByTestId('continue-shopping')).toBeEnabled();

    await page.getByTestId('continue-shopping').click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByTestId('inventory-list')).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
  });

  test('TC-CART-011: inventory refresh preserves selected products (observed behavior)', async ({ page }) => {
    await loginAsStandardUser(page);

    const products = page.getByTestId('inventory-item');
    const firstName = (await products.nth(0).getByTestId('inventory-item-name').innerText()).trim();
    const secondName = (await products.nth(1).getByTestId('inventory-item-name').innerText()).trim();
    await products.nth(0).getByRole('button', { name: 'Add to cart', exact: true }).click();
    await products.nth(1).getByRole('button', { name: 'Add to cart', exact: true }).click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');

    await page.reload();

    for (const name of [firstName, secondName]) {
      const selected = page.getByTestId('inventory-item').filter({
        has: page.getByText(name, { exact: true }),
      });
      await expect(selected.getByRole('button', { name: 'Remove', exact: true })).toBeVisible();
    }
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
    await page.getByTestId('shopping-cart-link').click();
    await expect(page.getByTestId('inventory-item')).toHaveCount(2);
  });

  test('TC-CART-012: every visible catalog product can be added once', async ({ page }) => {
    await loginAsStandardUser(page);

    const products = page.getByTestId('inventory-item');
    await expect(products.first()).toBeVisible();
    const productCount = await products.count();
    const expectedProducts = [];
    expect(productCount).toBeGreaterThan(0);

    for (let index = 0; index < productCount; index += 1) {
      const product = products.nth(index);
      expectedProducts.push({
        name: (await product.getByTestId('inventory-item-name').innerText()).trim(),
        price: (await product.getByTestId('inventory-item-price').innerText()).trim(),
      });
      await product.getByRole('button', { name: 'Add to cart', exact: true }).click();
      await expect(product.getByRole('button', { name: 'Remove', exact: true })).toBeVisible();
    }

    await expect(page.getByTestId('shopping-cart-badge')).toHaveText(String(productCount));
    await page.getByTestId('shopping-cart-link').click();
    const cartItems = page.getByTestId('inventory-item');
    await expect(cartItems).toHaveCount(productCount);

    for (const expectedProduct of expectedProducts) {
      const cartItem = cartItems.filter({
        has: page.getByText(expectedProduct.name, { exact: true }),
      });
      await expect(cartItem).toHaveCount(1);
      await expect(cartItem.getByTestId('inventory-item-price')).toHaveText(expectedProduct.price);
      await expect(cartItem.getByTestId('item-quantity')).toHaveText('1');
    }
  });
});
