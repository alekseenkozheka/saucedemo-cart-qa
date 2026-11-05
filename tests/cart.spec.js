const { test, expect } = require('playwright/test');

test('TC-CART-001: one added product appears in the cart', async ({ page }) => {
  // Открываем сайт и входим с общедоступным демоаккаунтом.
  await page.goto('/');
  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('login-button').click();

  // В отдельном браузерном контексте проверяем, что корзина пуста.
  await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
  const product = page.getByTestId('inventory-item').first();
  await expect(product).toBeVisible();

  // Сохраняем название и цену из каталога для сравнения с корзиной.
  const expectedName = (await product.getByTestId('inventory-item-name').innerText()).trim();
  const expectedPrice = (await product.getByTestId('inventory-item-price').innerText()).trim();

  await product.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await expect(product.getByRole('button', { name: 'Remove', exact: true })).toBeVisible();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  await page.getByTestId('shopping-cart-link').click();
  await expect(page).toHaveURL(/\/cart\.html$/);

  // Сравниваем содержимое корзины с ожидаемыми результатами кейса.
  const cartItems = page.getByTestId('inventory-item');
  await expect(cartItems).toHaveCount(1);
  const cartItem = cartItems.first();
  await expect(cartItem).toBeVisible();
  await expect(cartItem.getByTestId('inventory-item-name')).toBeVisible();
  await expect(cartItem.getByTestId('inventory-item-name')).toHaveText(expectedName);
  await expect(cartItem.getByTestId('inventory-item-price')).toBeVisible();
  await expect(cartItem.getByTestId('inventory-item-price')).toHaveText(expectedPrice);
  await expect(cartItem.getByTestId('item-quantity')).toBeVisible();
  await expect(cartItem.getByTestId('item-quantity')).toHaveText('1');
  await expect(page.getByTestId('shopping-cart-badge')).toBeVisible();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
});
