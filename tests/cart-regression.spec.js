// spec: specs/cart-regression.md
// seed: tests/seed.spec.ts
const { test, expect } = require('playwright/test');

test.describe('SauceDemo cart regression', () => {
  test('TC-CART-003: remove one product from two', async ({ page }) => {
    // Seed: log in through the public demo account in a fresh browser context.
    await page.goto('/');
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('login-button').click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);

    // 1. Add two distinct products and open the cart.
    const products = page.getByTestId('inventory-item');
    const productA = products.nth(0);
    const productB = products.nth(1);
    const nameA = (await productA.getByTestId('inventory-item-name').innerText()).trim();
    const nameB = (await productB.getByTestId('inventory-item-name').innerText()).trim();
    const priceB = (await productB.getByTestId('inventory-item-price').innerText()).trim();
    expect(nameA).not.toBe(nameB);
    await productA.getByRole('button', { name: 'Add to cart', exact: true }).click();
    await productB.getByRole('button', { name: 'Add to cart', exact: true }).click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
    await page.getByTestId('shopping-cart-link').click();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(page.getByTestId('inventory-item')).toHaveCount(2);

    // 2. Remove the first named product and verify the second remains with quantity 1 and badge 1.
    const cartItems = page.getByTestId('inventory-item');
    const cartA = cartItems.filter({ has: page.getByText(nameA, { exact: true }) });
    const cartB = cartItems.filter({ has: page.getByText(nameB, { exact: true }) });
    await expect(cartA).toHaveCount(1);
    await expect(cartB).toHaveCount(1);
    await cartA.getByRole('button', { name: 'Remove', exact: true }).click();
    await expect(cartA).toHaveCount(0);
    await expect(cartB).toHaveCount(1);
    await expect(cartB.getByTestId('inventory-item-price')).toHaveText(priceB);
    await expect(cartB.getByTestId('item-quantity')).toHaveText('1');
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  });

  test('TC-CART-004: Continue Shopping preserves the cart', async ({ page }) => {
    // Seed: log in through the public demo account in a fresh browser context.
    await page.goto('/');
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('login-button').click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);

    // 1. Record and add one product, then open the cart.
    const product = page.getByTestId('inventory-item').first();
    const expectedName = (await product.getByTestId('inventory-item-name').innerText()).trim();
    const expectedPrice = (await product.getByTestId('inventory-item-price').innerText()).trim();
    await product.getByRole('button', { name: 'Add to cart', exact: true }).click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
    await page.getByTestId('shopping-cart-link').click();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(page.getByTestId('inventory-item')).toHaveCount(1);

    // 2. Select Continue Shopping and verify that the selection and badge are retained.
    await page.getByRole('button', { name: 'Continue Shopping', exact: true }).click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    const selectedProduct = page.getByTestId('inventory-item').filter({
      has: page.getByText(expectedName, { exact: true }),
    });
    await expect(selectedProduct).toHaveCount(1);
    await expect(selectedProduct.getByRole('button', { name: 'Remove', exact: true })).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');

    // 3. Reopen the cart and verify the same product remains exactly once.
    await page.getByTestId('shopping-cart-link').click();
    await expect(page).toHaveURL(/\/cart\.html$/);
    const cartItem = page.getByTestId('inventory-item').filter({
      has: page.getByText(expectedName, { exact: true }),
    });
    await expect(cartItem).toHaveCount(1);
    await expect(cartItem.getByTestId('inventory-item-price')).toHaveText(expectedPrice);
    await expect(cartItem.getByTestId('item-quantity')).toHaveText('1');
  });

  test('TC-CART-007: remove the final product', async ({ page }) => {
    // Seed: log in through the public demo account in a fresh browser context.
    await page.goto('/');
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('login-button').click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);

    // 1. Add one recorded product and open the cart.
    const product = page.getByTestId('inventory-item').first();
    const expectedName = (await product.getByTestId('inventory-item-name').innerText()).trim();
    await product.getByRole('button', { name: 'Add to cart', exact: true }).click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
    await page.getByTestId('shopping-cart-link').click();
    await expect(page).toHaveURL(/\/cart\.html$/);
    const cartItem = page.getByTestId('inventory-item').filter({
      has: page.getByText(expectedName, { exact: true }),
    });
    await expect(cartItem).toHaveCount(1);

    // 2. Remove the only row and verify that the cart is empty and usable.
    await cartItem.getByRole('button', { name: 'Remove', exact: true }).click();
    await expect(page.getByTestId('inventory-item')).toHaveCount(0);
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(page.getByTestId('title')).toHaveText('Your Cart');
    await expect(page.getByRole('button', { name: 'Continue Shopping', exact: true })).toBeVisible();
  });

  test('TC-CART-008: refresh preserves a populated cart (observed behavior; requirement unconfirmed)', async ({ page }) => {
    // Seed: log in through the public demo account in a fresh browser context.
    await page.goto('/');
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('login-button').click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);

    // 1. Record and add two distinct products, then open the populated cart.
    const products = page.getByTestId('inventory-item');
    const productA = products.nth(0);
    const productB = products.nth(1);
    const nameA = (await productA.getByTestId('inventory-item-name').innerText()).trim();
    const priceA = (await productA.getByTestId('inventory-item-price').innerText()).trim();
    const nameB = (await productB.getByTestId('inventory-item-name').innerText()).trim();
    const priceB = (await productB.getByTestId('inventory-item-price').innerText()).trim();
    expect(nameA).not.toBe(nameB);
    await productA.getByRole('button', { name: 'Add to cart', exact: true }).click();
    await productB.getByRole('button', { name: 'Add to cart', exact: true }).click();
    await page.getByTestId('shopping-cart-link').click();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(page.getByTestId('inventory-item')).toHaveCount(2);
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');

    // 2. Reload and verify observed persistence; this is not a confirmed business requirement.
    await page.reload();
    await expect(page).toHaveURL(/\/cart\.html$/);
    const cartItems = page.getByTestId('inventory-item');
    const cartA = cartItems.filter({ has: page.getByText(nameA, { exact: true }) });
    const cartB = cartItems.filter({ has: page.getByText(nameB, { exact: true }) });
    await expect(cartItems).toHaveCount(2);
    await expect(cartA).toHaveCount(1);
    await expect(cartB).toHaveCount(1);
    await expect(cartA.getByTestId('inventory-item-price')).toHaveText(priceA);
    await expect(cartB.getByTestId('inventory-item-price')).toHaveText(priceB);
    await expect(cartA.getByTestId('item-quantity')).toHaveText('1');
    await expect(cartB.getByTestId('item-quantity')).toHaveText('1');
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
  });
});
