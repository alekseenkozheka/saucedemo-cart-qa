# Draft: Empty cart can open the Checkout information form

## Classification

- **Type:** Training-requirement discrepancy
- **Status:** Draft; requires project triage
- **Related case:** TC-CART-006
- **Scope note:** This draft compares the public demo with the project's training requirement. It is not a confirmed defect report for the official SauceDemo product.

## Environment

- **Application:** Public SauceDemo demo, `https://www.saucedemo.com/`
- **Browser:** Chromium via Playwright
- **Account:** `standard_user`
- **Checked by:** AI agent
- **Checked at:** 2026-11-04 19:24:35–19:24:53 CET (UTC+01:00)

## Preconditions

- The user is authenticated.
- The cart is empty and has no numeric badge.

## Steps to reproduce

1. Log in as `standard_user`.
2. Confirm that the cart is empty.
3. Open the cart.
4. Select **Checkout**.

## Expected result

The user cannot reach the Checkout information form while the cart is empty. The training requirement does not prescribe an error message or a specific blocking mechanism.

## Actual result

The application navigates to `/checkout-step-one.html`. The **Checkout: Your Information** form is displayed with First Name, Last Name, Zip/Postal Code, Cancel, and Continue controls while the cart remains empty.

## Evidence and next step

The behavior was reproduced once by the agent during this repeat check. Reconfirm according to the team's evidence policy, then triage against the project-specific training requirement before deciding whether to automate it or report it outside the training project.

