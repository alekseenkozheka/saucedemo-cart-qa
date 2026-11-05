# SauceDemo Manual Test Cases

## Purpose and evidence labels

This document is the executable manual test set for the SauceDemo training project. It preserves the established cart IDs and adds separate ID namespaces for login, catalog, and checkout.

Expectation labels:

- **Confirmed requirement** — explicitly defined for this project.
- **Observed behavior** — verified against the current demo UI on 2026-11-04, but not backed by a supplied product requirement.
- **Assumption** — a proposed outcome that needs product-owner confirmation. A difference from an assumption is not automatically a defect.

Common environment:

- URL: `https://www.saucedemo.com/`
- Browser: current desktop Chromium
- Default account: `standard_user` / `secret_sauce`
- Unless a case says otherwise, start in a new browser context with no selected products.

Risk-based priorities:

- **P1** — loss of access, the core cart/purchase path, or violation of an explicit project rule.
- **P2** — important validation, session/state transitions, and common navigation whose failure has a practical workaround.
- **P3** — secondary navigation, breadth/capacity checks, or behavior observed in the demo but not confirmed as a business requirement.

## Login

### TC-LOGIN-001 — Log in with the standard demo account

- **Type:** Functional, positive, smoke
- **Priority:** P1
- **Expectation basis:** Confirmed project access path; page details are observed behavior
- **Preconditions:** User is logged out and the login page is open.
- **Test data:** Username `standard_user`; password `secret_sauce`

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Inspect the login page. | Username, Password, and Login controls are visible and enabled. | Observed behavior |
| 2 | Enter the valid username and password. | Both values are accepted by their fields. | Observed behavior |
| 3 | Select **Login**. | The user reaches `/inventory.html`; the **Products** heading and product list are visible. | Confirmed requirement |
| 4 | Inspect the cart indicator. | The initial cart has no numeric badge. | Observed behavior |

### TC-LOGIN-002 — Reject an invalid password

- **Type:** Functional, negative
- **Priority:** P2
- **Expectation basis:** Observed behavior
- **Preconditions:** User is logged out and the login page is open.
- **Test data:** Username `standard_user`; password `wrong_password`

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Enter the username and invalid password. | Both values are present in their fields. | Observed behavior |
| 2 | Select **Login**. | The user remains on the login page and the catalog is not displayed. | Observed behavior |
| 3 | Inspect the validation alert. | The alert states: “Epic sadface: Username and password do not match any user in this service”. | Observed behavior |

### TC-LOGIN-003 — Log out from the product catalog

- **Type:** Functional, positive
- **Priority:** P2
- **Expectation basis:** Observed behavior
- **Preconditions:** `standard_user` is authenticated on the catalog page.
- **Test data:** None

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Open the application menu. | All Items, Dynamic Catalog, About, Logout, and Reset App State are available. | Observed behavior |
| 2 | Select **Logout**. | The login page opens at the base URL. | Observed behavior |
| 3 | Inspect the page. | Login fields are visible and the product catalog is no longer displayed. | Observed behavior |

## Catalog

### TC-CATALOG-001 — Display complete product cards

- **Type:** Functional, UI/data integrity
- **Priority:** P2
- **Expectation basis:** Observed behavior
- **Preconditions:** `standard_user` is authenticated with an empty cart.
- **Test data:** Current static catalog

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Open `/inventory.html`. | The **Products** heading and sorting control are visible. | Observed behavior |
| 2 | Inspect every visible product card. | Each card has an image, non-empty name, description, price, and **Add to cart** action. | Observed behavior |
| 3 | Count the current cards. | Six distinct products are visible in the current demo dataset. | Observed behavior |
| 4 | Compare product names within the list. | No product name is duplicated. | Observed behavior |

### TC-CATALOG-002 — Sort products using the available modes

- **Type:** Functional, data ordering
- **Priority:** P2
- **Expectation basis:** Observed behavior
- **Preconditions:** `standard_user` is authenticated on the catalog page.
- **Test data:** Sort modes A–Z, Z–A, price low–high, price high–low

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Select **Name (A to Z)**. | Names are ordered ascending. | Observed behavior |
| 2 | Select **Name (Z to A)**. | Names are ordered descending. | Observed behavior |
| 3 | Select **Price (low to high)**. | Numeric prices are non-decreasing; currently the first price is $7.99 and the last is $49.99. | Observed behavior |
| 4 | Select **Price (high to low)**. | Numeric prices are non-increasing. | Observed behavior |
| 5 | Inspect the cards after each change. | The same product set remains present; sorting does not add or remove products. | Observed behavior |

### TC-CATALOG-003 — Open product details and return to the catalog

- **Type:** Functional, navigation/data integrity
- **Priority:** P3
- **Expectation basis:** Observed behavior
- **Preconditions:** `standard_user` is authenticated on the catalog page.
- **Test data:** Sauce Labs Backpack

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Record the product name, description, and price in the catalog. | Values are available for comparison. | Observed behavior |
| 2 | Select the product name or image. | The product detail URL opens with the selected product. | Observed behavior |
| 3 | Compare the detail data with the catalog data. | Name, description, and price match; **Add to cart** is available. | Observed behavior |
| 4 | Select **Back to products**. | The catalog page opens and remains usable. | Observed behavior |

## Cart

### TC-CART-001 — Add one product

- **Type:** Functional, positive, regression
- **Priority:** P1
- **Expectation basis:** Confirmed requirement
- **Preconditions:** Authenticated `standard_user`; empty cart.
- **Test data:** Any visible product; record its name and price

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Add one recorded product from the catalog. | Its action changes to **Remove** and the cart badge becomes `1`. | Confirmed requirement |
| 2 | Open the cart. | Exactly one cart row is present. | Confirmed requirement |
| 3 | Compare the row with the recorded product. | Name and price match; quantity is `1`. | Confirmed requirement |

### TC-CART-002 — Add two different products

- **Type:** Functional, positive, regression
- **Priority:** P1
- **Expectation basis:** Confirmed requirement
- **Preconditions:** Authenticated `standard_user`; empty cart.
- **Test data:** Two different visible products; record names and prices

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Add the first product. | Badge becomes `1`. | Confirmed requirement |
| 2 | Add the second, different product. | Badge becomes `2`. | Confirmed requirement |
| 3 | Open the cart. | Exactly two rows are present. | Confirmed requirement |
| 4 | Compare both rows with the catalog data. | Each product appears once with its original price and quantity `1`. | Confirmed requirement |

### TC-CART-003 — Remove one product from two

- **Type:** Functional, positive, regression
- **Priority:** P1
- **Expectation basis:** Confirmed requirement
- **Preconditions:** Authenticated `standard_user`; two different products are in the cart.
- **Test data:** Names of both selected products

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Open the cart. | Both named products are present and the badge is `2`. | Confirmed requirement |
| 2 | Select **Remove** for one named row. | The selected row disappears. | Confirmed requirement |
| 3 | Inspect the remaining cart. | The other named row remains once with quantity `1`; badge becomes `1`. | Confirmed requirement |

### TC-CART-004 — Continue Shopping preserves the cart

- **Type:** Functional, navigation, regression
- **Priority:** P2
- **Expectation basis:** Confirmed requirement
- **Preconditions:** Authenticated `standard_user`; one recorded product is in the cart.
- **Test data:** Selected product name and price

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Open the populated cart. | The recorded product is present and badge is `1`. | Confirmed requirement |
| 2 | Select **Continue Shopping**. | The catalog opens. | Confirmed requirement |
| 3 | Inspect the selected product and badge. | The product shows **Remove** and badge remains `1`. | Confirmed requirement |
| 4 | Reopen the cart. | The same product remains once with the same price and quantity `1`. | Confirmed requirement |

### TC-CART-005 — Attempt to add an already selected product again

- **Type:** Functional, boundary/UI constraint
- **Priority:** P2
- **Expectation basis:** Confirmed interface path; current control state is observed behavior
- **Preconditions:** Authenticated `standard_user`; empty cart.
- **Test data:** Any one visible product

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Add the product from its catalog card. | The badge becomes `1`. | Confirmed requirement |
| 2 | Inspect the same product card. | **Add to cart** is no longer available; **Remove** is shown instead. There is no supported second Add action through the normal UI. | Observed behavior |
| 3 | Open the cart. | Exactly one row exists for the product, with quantity `1`; badge remains `1`. | Confirmed requirement |

Do not force a duplicate through API, storage, or DOM manipulation: that is outside this interface case.

### TC-CART-006 — Block checkout for an empty cart

- **Type:** Functional, negative, regression
- **Priority:** P1
- **Expectation basis:** Confirmed training requirement; blocking presentation is unspecified
- **Preconditions:** Authenticated `standard_user`; cart contains no rows.
- **Test data:** No product

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Open the cart. | No product rows and no numeric badge are shown. | Observed behavior |
| 2 | Attempt to start checkout. | The user cannot reach the checkout information form while the cart is empty. The UI may disable Checkout or block the transition after interaction. | Confirmed requirement |
| 3 | Record the URL, control state, and any message. | The result demonstrates that checkout did not start. No exact error text or blocking mechanism is required. | Confirmed requirement |

During UI inspection on 2026-11-04, selecting **Checkout** opened `/checkout-step-one.html` despite the empty cart. An agent repeated the check in Chromium at 19:24:35–19:24:53 CET and reproduced the same transition. This is recorded as a discrepancy against the training requirement, not as a user-reported manual result or a confirmed defect of the official SauceDemo application.

### TC-CART-007 — Remove the final product

- **Type:** Functional, boundary, regression
- **Priority:** P1
- **Expectation basis:** Confirmed requirement
- **Preconditions:** Authenticated `standard_user`; exactly one product is in the cart.
- **Test data:** Selected product name

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Open the cart. | One row is present and badge is `1`. | Confirmed requirement |
| 2 | Remove the only row. | No product rows remain and the numeric badge disappears. | Confirmed requirement |
| 3 | Inspect the page controls. | **Your Cart** and **Continue Shopping** remain available. | Confirmed requirement |

### TC-CART-008 — Refresh a populated cart

- **Type:** Functional, state persistence
- **Priority:** P2
- **Expectation basis:** Observed behavior; business requirement unconfirmed
- **Preconditions:** Authenticated `standard_user`; two recorded products are in the cart.
- **Test data:** Selected names and prices

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Open the cart. | Two matching rows and badge `2` are visible. | Observed behavior |
| 2 | Refresh `/cart.html` in the same session. | The user remains on the cart page. | Observed behavior |
| 3 | Compare state after refresh. | Both rows, prices, quantities, and badge `2` are preserved. | Observed behavior |

Treat a difference as a change from observed behavior until persistence is confirmed as a business requirement.

### TC-CART-009 — Track badge and action transitions

- **Type:** Functional, state transition
- **Priority:** P2
- **Expectation basis:** Observed behavior
- **Preconditions:** Authenticated `standard_user`; empty cart.
- **Test data:** Two different products

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Add the first product. | Its action becomes **Remove**; badge is `1`. | Observed behavior |
| 2 | Add the second product. | Both actions show **Remove**; badge is `2`. | Observed behavior |
| 3 | Remove the first product from the catalog. | Its action returns to **Add to cart**; badge is `1`. | Observed behavior |
| 4 | Remove the second product. | Its action returns to **Add to cart**; numeric badge is absent. | Observed behavior |

### TC-CART-010 — Open and leave an initially empty cart

- **Type:** Functional, navigation, boundary
- **Priority:** P3
- **Expectation basis:** Observed behavior
- **Preconditions:** Authenticated `standard_user`; empty cart.
- **Test data:** None

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Open the empty cart. | `/cart.html` opens with **Your Cart**, no rows, and no numeric badge. | Observed behavior |
| 2 | Inspect navigation. | **Continue Shopping** is visible and enabled. | Observed behavior |
| 3 | Select **Continue Shopping**. | The catalog opens and the cart remains empty. | Observed behavior |

This case does not decide the empty-cart checkout rule covered by TC-CART-006.

### TC-CART-011 — Refresh a populated inventory page

- **Type:** Functional, state persistence
- **Priority:** P3
- **Expectation basis:** Observed behavior; business requirement unconfirmed
- **Preconditions:** Authenticated `standard_user`; two products selected on `/inventory.html`.
- **Test data:** Selected product names

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Confirm both selected products and badge `2`. | Both cards show **Remove**. | Observed behavior |
| 2 | Refresh the inventory page in the same session. | The page reloads without returning to login. | Observed behavior |
| 3 | Inspect selection state and open the cart. | Both cards still show **Remove**; badge and two cart rows remain. | Observed behavior |

### TC-CART-012 — Add every currently visible catalog product once

- **Type:** Functional, capacity/data integrity
- **Priority:** P3
- **Expectation basis:** Observed behavior; exact catalog size is not a requirement
- **Preconditions:** Authenticated `standard_user`; empty cart.
- **Test data:** Derive all visible product names and prices at runtime

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Record every visible product and derive the count. | The current demo exposes six distinct products. | Observed behavior |
| 2 | Add each visible product once. | Every selected card shows **Remove**; badge equals the derived count. | Observed behavior |
| 3 | Open the cart and compare its rows. | Every recorded product appears exactly once with its original price and quantity `1`; no extra row exists. | Observed behavior |

## Checkout

### TC-CHECKOUT-001 — Validate required checkout information

- **Type:** Functional, negative validation
- **Priority:** P1
- **Expectation basis:** Observed behavior
- **Preconditions:** Authenticated `standard_user`; one product in the cart; checkout information page open.
- **Test data:** Initially leave First Name, Last Name, and Zip/Postal Code empty

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Inspect the information page. | First Name, Last Name, Zip/Postal Code, Cancel, and Continue are visible. | Observed behavior |
| 2 | Select **Continue** with all fields empty. | The user remains on step one and alert “Error: First Name is required” appears. | Observed behavior |
| 3 | Enter First Name only and continue. | The user remains on step one and Last Name is identified as required. | Observed behavior |
| 4 | Enter Last Name but leave Zip/Postal Code empty and continue. | The user remains on step one and Zip/Postal Code is identified as required. | Observed behavior |

### TC-CHECKOUT-002 — Complete checkout for one product

- **Type:** End-to-end, positive, smoke
- **Priority:** P1
- **Expectation basis:** Observed behavior
- **Preconditions:** Authenticated `standard_user`; empty cart.
- **Test data:** One recorded product; First Name `QA`; Last Name `Student`; Postal Code `10115`

| Step | Action | Expected result | Basis |
| ---: | --- | --- | --- |
| 1 | Add the recorded product and start checkout. | Checkout information page opens and badge remains `1`. | Observed behavior |
| 2 | Enter all customer fields and select **Continue**. | `/checkout-step-two.html` opens. | Observed behavior |
| 3 | Inspect the overview. | Product name and price match; quantity is `1`; item total, tax, total, payment, and shipping information are displayed. | Observed behavior |
| 4 | Select **Finish**. | `/checkout-complete.html` opens with “Thank you for your order!”. | Observed behavior |
| 5 | Inspect the final state. | Cart is empty and **Back Home** is available. | Observed behavior |

## Manual execution notes

- Record environment, date, tester, actual result, and evidence separately from this reusable case definition.
- A manual result must not be inferred from an automated result, and an automated result must not be inferred from a manual result.
- Report a product defect only after ruling out test-data, environment, locator, and requirement-interpretation issues.
