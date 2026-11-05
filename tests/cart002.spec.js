const { test, expect } = require('playwright/test');

test('TC-CART-002: two products appear in the cart', async ({ page }) => {
  // Вход в демоаккаунт и проверка пустой корзины.
  await page.goto('/');
  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('login-button').click();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);

  // Выбираем два разных товара и запоминаем их названия и цены.
  const products = page.getByTestId('inventory-item');
  await expect(products.nth(1)).toBeVisible();
  const productA = products.nth(0);
  const productB = products.nth(1);
  const nameA = (await productA.getByTestId('inventory-item-name').innerText()).trim();
  const priceA = (await productA.getByTestId('inventory-item-price').innerText()).trim();
  const nameB = (await productB.getByTestId('inventory-item-name').innerText()).trim();
  const priceB = (await productB.getByTestId('inventory-item-price').innerText()).trim();
  expect(nameA).not.toBe(nameB);

  // Добавляем оба товара и открываем корзину.
  await productA.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  await productB.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
  await page.getByTestId('shopping-cart-link').click();
  await expect(page).toHaveURL(/\/cart\.html$/);

  // Проверяем оба товара, их количество, цены и счетчик корзины.
  const cartItems = page.getByTestId('inventory-item');
  await expect(cartItems).toHaveCount(2);
  const cartA = cartItems.filter({ has: page.getByText(nameA, { exact: true }) });
  const cartB = cartItems.filter({ has: page.getByText(nameB, { exact: true }) });
  await expect(cartA).toHaveCount(1);
  await expect(cartB).toHaveCount(1);
  await expect(cartA).toBeVisible();
  await expect(cartB).toBeVisible();
  await expect(cartA.getByTestId('inventory-item-name')).toBeVisible();
  await expect(cartB.getByTestId('inventory-item-name')).toBeVisible();
  await expect(cartA.getByTestId('inventory-item-price')).toBeVisible();
  await expect(cartB.getByTestId('inventory-item-price')).toBeVisible();
  await expect(cartA.getByTestId('item-quantity')).toBeVisible();
  await expect(cartB.getByTestId('item-quantity')).toBeVisible();
  await expect(cartA.getByTestId('inventory-item-price')).toHaveText(priceA);
  await expect(cartB.getByTestId('inventory-item-price')).toHaveText(priceB);
  await expect(cartA.getByTestId('item-quantity')).toHaveText('1');
  await expect(cartB.getByTestId('item-quantity')).toHaveText('1');
  await expect(page.getByTestId('shopping-cart-badge')).toBeVisible();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
});
