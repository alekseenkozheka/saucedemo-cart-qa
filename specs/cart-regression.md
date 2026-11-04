# SauceDemo Cart Regression Automation Plan

## Scope and execution model

This plan covers cart regression behavior for `standard_user`. Each automated case must log in through the same flow as `tests/seed.spec.ts` and run in a fresh Playwright browser context so that its initial cart is independent.

Confirmed repository coverage:

- `TC-CART-001` is automated in `tests/cart.spec.js`: add one product and validate its cart row and badge.
- `TC-CART-002` is automated in `tests/cart002.spec.js`: add two different products and validate both rows and badge.
- `TC-CART-003` previously passed manually and now has independent automated coverage.

Observed during the earlier Planner exploration:

- A fresh seeded session has no numeric cart badge.
- Adding a product changes its catalog action from **Add to cart** to **Remove**.
- No second **Add to cart** action for an already selected product is exposed through the normal UI.
- Removing products decrements the badge; removing the final product removes the numeric badge.
- **Continue Shopping** returns to the inventory page while retaining the selected product.
- A same-session refresh of a populated cart retains its rows and badge. This is observed application behavior, not a confirmed business requirement.

Unconfirmed requirements and assumptions:

- The current `standard_user` catalog is suitable regression data.
- Cart quantity represents distinct selected products because the UI has no quantity editor and shows quantity `1` per row.
- An empty cart is represented by absence of the numeric badge rather than a visible zero.
- `TC-CART-005` is interpreted as verifying that the normal UI prevents a duplicate add by replacing **Add to cart** with **Remove**. Direct API, storage, or DOM manipulation is out of scope.
- The required outcome of selecting **Checkout** with an empty cart is not confirmed for `TC-CART-006`. The plan must not assert an invented error, blocked navigation, or successful navigation until the requirement is supplied.
- Refresh persistence in `TC-CART-008` and `TC-CART-011` is an assertion of observed current behavior, not a confirmed business requirement.

## Source manual cases and automation coverage

### TC-CART-001 [EXISTING AUTOMATED] Add one product

**File:** `tests/cart.spec.js`

1. Log in from a fresh context and verify that the numeric badge is absent.
2. Record one product's name and price, add it, and open the cart.
3. Verify exactly one matching row, its price, quantity `1`, and badge `1`.

### TC-CART-002 [EXISTING AUTOMATED] Add two different products

**File:** `tests/cart002.spec.js`

1. Log in from a fresh context and record two distinct products.
2. Add both and open the cart.
3. Verify both rows exactly once with their prices, quantity `1`, and badge `2`.

### TC-CART-003 [MANUAL PASSED; AUTOMATED] Remove one product from two

**File:** `tests/cart-regression.spec.js`

1. From an independent empty cart, add two distinct products and open the cart.
2. Remove one named product.
3. Verify that the removed row is absent, the other named row remains exactly once with quantity `1`, and the badge is `1`.

The prior manual result did not pre-approve the automated result; automation is evaluated by its own run.

### TC-CART-004 [AUTOMATED] Continue Shopping preserves the cart

**File:** `tests/cart-regression.spec.js`

1. From an independent empty cart, add one recorded product and open the cart.
2. Select **Continue Shopping**.
3. Verify navigation to `/inventory.html`, the selected product's **Remove** action, and badge `1`.
4. Reopen the cart and verify the same product remains exactly once with its original price and quantity `1`.

### TC-CART-005 [PLANNED] Attempt to add an already selected product again

1. From an independent empty cart, add one product.
2. Inspect the selected product in the catalog.
3. Verify the observed UI constraint: **Add to cart** is no longer available for that product and **Remove** is shown instead.
4. Verify the badge remains `1` and the cart contains one row for the product.

No duplicate add is attempted through unsupported API, storage, DOM, or direct-request manipulation.

### TC-CART-006 [REQUIREMENT UNCONFIRMED] Attempt checkout with an empty cart

1. From an independent empty cart, open `/cart.html` and verify that there are no cart rows and no numeric badge.
2. Verify whether the **Checkout** control is available and record the observed behavior when it is selected.
3. Do not assign a pass/fail expectation to the resulting navigation, validation, or message until the product requirement is confirmed.

This case is not ready for stable regression automation because its expected outcome is unspecified. In particular, no error message or rejection behavior is assumed.

### TC-CART-007 [AUTOMATED] Remove the final product

**File:** `tests/cart-regression.spec.js`

1. From an independent empty cart, add one recorded product and open the cart.
2. Remove the only row.
3. Verify that no cart rows remain, the numeric badge is absent, the cart page remains visible, and **Continue Shopping** remains available.

### TC-CART-008 [AUTOMATED; OBSERVED BEHAVIOR] Refresh a populated cart

**File:** `tests/cart-regression.spec.js`

1. From an independent empty cart, add two recorded products and open the cart.
2. Reload `/cart.html` in the same authenticated browser context.
3. Verify the observed current behavior: both rows remain exactly once with their original prices and quantity `1`, and the badge remains `2`.

Persistence after refresh is checked as observed behavior; the business requirement is not confirmed.

## Additional regression scenarios

Additional scenarios use free IDs beginning at `TC-CART-009` and do not reuse the source manual IDs.

### TC-CART-009 Catalog badge and action transitions

1. Add two distinct products and verify badge transitions from absent to `1` and then `2`.
2. Verify each selected product changes from **Add to cart** to **Remove**.
3. Remove both from the catalog one at a time and verify badge transitions to `1` and then becomes absent.
4. Verify each removed product returns to **Add to cart**.

### TC-CART-010 Open and leave an initially empty cart

1. Open the cart without adding a product.
2. Verify `/cart.html`, the cart heading, no item rows, no numeric badge, and enabled **Continue Shopping**.
3. Select **Continue Shopping** and verify return to the product catalog with the cart still empty.

This case deliberately does not assert empty-cart checkout behavior, which belongs to unconfirmed `TC-CART-006`.

### TC-CART-011 [OBSERVED BEHAVIOR] Refresh a populated inventory page

1. Add two distinct products on `/inventory.html`.
2. Reload the inventory page in the same authenticated context.
3. Verify the observed current behavior: both products still show **Remove**, badge `2` remains, and both products appear exactly once in the cart.

Persistence after refresh is checked as observed behavior; the business requirement is not confirmed.

### TC-CART-012 Add every currently visible catalog product once

1. Record the name and price of every visible catalog product and derive the product count at runtime.
2. Add every product once and verify that the badge equals the derived count.
3. Open the cart and verify every recorded product exactly once with its original price and quantity `1`, with no extra rows.

The current catalog appears static, but an exact six-product requirement is not assumed.

## Pass/fail policy

- Each automated test starts in a new browser context and must not depend on test order or shared cart state.
- A test passes only when its documented observable assertions pass without weakening expectations to match a run result.
- A failed automation result is evidence for analysis, not by itself a confirmed product defect. Locator problems, environment issues, test assumptions, and reproducibility must be evaluated first.
