# SauceDemo Coverage Matrix

## Scope

This matrix maps the reusable manual cases in `docs/manual-test-cases.md` to the current Playwright suite. Coverage status describes implemented assertions, not a manual or automated execution result.

Automation priority:

- **P0** — critical smoke or purchase path.
- **P1** — high-value regression or state transition.
- **P2** — useful secondary coverage.
- **P3** — lower-risk breadth or data-volume coverage.
- **Blocked** — do not encode a mandatory expectation until the requirement is confirmed.

## Manual-to-automation mapping

| Manual case | Scenario | Automated coverage | Coverage gap | Next automation priority |
| --- | --- | --- | --- | --- |
| TC-LOGIN-001 | Valid standard-user login | Covered by `SEED-LOGIN` in `tests/seed.spec.ts` | Automated title uses the service seed ID rather than the manual ID. | Covered |
| TC-LOGIN-002 | Invalid password | Full in `tests/user-journeys.spec.js` | None for the documented password mismatch path. | Covered |
| TC-LOGIN-003 | Logout | None | Logout and resulting unauthenticated page are manual only. | P1 |
| TC-CATALOG-001 | Complete product cards | Partial through `SEED-LOGIN` | Seed checks the list and first item, not every card field or uniqueness. | P2 |
| TC-CATALOG-002 | Available sort modes | Partial in `tests/user-journeys.spec.js` | Price low-to-high is automated; A–Z, Z–A, and high-to-low remain manual. | P2 |
| TC-CATALOG-003 | Product details and return | None | Detail/catalog data parity and Back to products are manual only. | P2 |
| TC-CART-001 | Add one product | Full in `tests/cart.spec.js` | None. | Covered |
| TC-CART-002 | Add two products | Full in `tests/cart002.spec.js` | None. | Covered |
| TC-CART-003 | Remove one product from two | Full in `tests/cart-regression.spec.js` | None. | Covered |
| TC-CART-004 | Continue Shopping preserves cart | Full in `tests/cart-regression.spec.js` | None. | Covered |
| TC-CART-005 | No duplicate Add path in normal UI | None | Button transition and exactly one row are manual only. | P1 |
| TC-CART-006 | Block checkout for an empty cart | None | An agent repeat check reproduced navigation to the information form. This evidence is outside the saved automated report; error text and blocking mechanism remain unspecified. | P1 after project triage |
| TC-CART-007 | Remove final product | Full in `tests/cart-regression.spec.js` | None. | Covered |
| TC-CART-008 | Refresh populated cart | Full in `tests/cart-regression.spec.js` | Assertion captures observed persistence, not a confirmed requirement. | Covered as observation |
| TC-CART-009 | Badge and action transitions | None | Full add/remove transition sequence is manual only. | P1 |
| TC-CART-010 | Initially empty cart navigation | None | Empty cart and Continue Shopping path are manual only. | P2 |
| TC-CART-011 | Refresh populated inventory | None | Observed inventory-page persistence is manual only. | P2 after requirement review |
| TC-CART-012 | Add all visible products | None | Derived catalog-count and full row-set comparison are manual only. | P3 |
| TC-CHECKOUT-001 | Required checkout information | Partial in `tests/user-journeys.spec.js` | First Name validation is automated; sequential Last Name and postal-code validation remain manual. | P1 |
| TC-CHECKOUT-002 | Complete one-product checkout | Full in `tests/user-journeys.spec.js` | Tax arithmetic is displayed and the item subtotal is checked; independent tax formula validation is not defined. | Covered |

## Automated execution evidence

Automated results below come only from the single expanded Chromium run. They do not represent manual execution.

- **Report:** `reports/expanded-regression-2026-11-04-chromium/results.json`
- **Result:** 11 Passed, 0 Failed, 0 Timed out, 0 Flaky, 0 Skipped
- **Retries:** 0

| Automated check | Result |
| --- | --- |
| TC-CART-001 | Passed |
| TC-CART-002 | Passed |
| TC-CART-003 | Passed |
| TC-CART-004 | Passed |
| TC-CART-007 | Passed |
| TC-CART-008 | Passed as an observed-behavior check |
| SEED-LOGIN | Passed |
| TC-LOGIN-002 | Passed |
| TC-CATALOG-002 price low-to-high | Passed |
| TC-CHECKOUT-001 First Name validation | Passed |
| TC-CHECKOUT-002 | Passed |

## Manual execution evidence

Manual evidence is recorded separately from automation:

| Case | User-reported manual status | User-reported observation | QA assessment | Requirement note |
| --- | --- | --- | --- | --- |
| TC-CART-001 | Not provided | All other checked details were correct, but the cart image was not displayed. | Passed for the checks recorded in the previous QA report. This is an assessment, not a user-reported manual status. | Displaying a product image in the cart is not a confirmed requirement. |
| TC-CART-002 | Not provided | All other checked details were correct, but the cart image was not displayed. | Passed for the checks recorded in the previous QA report. This is an assessment, not a user-reported manual status. | Displaying a product image in the cart is not a confirmed requirement. |
| TC-CART-003 | Passed | The user explicitly reported Passed. | No separate QA inference is used for the manual status. | Date and evidence reference were not supplied. |

Sources:

- **User report:** the statements about the missing cart image, the correctness of the other checked details, and the explicit Passed result for TC-CART-003.
- **Previous QA report:** the Passed assessment for the recorded TC-CART-001 and TC-CART-002 checks. It does not convert those cases into user-reported manual Passed results.
- No other case is assigned a manual Passed or Failed result. UI inspection and automated execution are not treated as manual execution evidence.

## Agent verification evidence

Agent verification is kept separate from user-reported manual results and the saved automated run:

| Case | Checked by | Browser | Time | Result | Source |
| --- | --- | --- | --- | --- | --- |
| TC-CART-006 | AI agent | Chromium via Playwright | 2026-11-04 19:24:35–19:24:53 CET (UTC+01:00) | Empty cart opened `/checkout-step-one.html`; discrepancy reproduced against the training requirement. | Live public demo check; not part of `reports/expanded-regression-2026-11-04-chromium/results.json` |

Draft: `docs/bug-report-tc-cart-006-draft.md`. This is not labeled as a confirmed defect of the official SauceDemo application.

## Recommended automation order

1. **P1:** TC-CART-005 — small, stable UI constraint that protects against duplicate cart rows.
2. **P1:** TC-CART-009 — concentrated coverage of badge/action state transitions.
3. **P1:** Complete TC-CHECKOUT-001 for Last Name and postal-code validation.
4. **P1:** TC-LOGIN-003 — protect session termination and return to login.
5. **P2:** Complete TC-CATALOG-002 and add TC-CATALOG-003.
6. **P2/P3:** TC-CART-010, TC-CART-011, TC-CART-012 according to maintenance value.
7. **P1 after project triage:** TC-CART-006 — decide how the training project will classify the reproduced discrepancy, then automate without requiring a specific error message or blocking mechanism.

## ID and scope consistency notes

- No ID is reused for two unrelated scenarios.
- TC-CATALOG-002 has broader manual scope than its current automated implementation: the manual case covers all four sort modes, while the automated result covers only price low-to-high.
- TC-CHECKOUT-001 has broader manual scope than its current automated implementation: the manual case covers all required fields, while the automated result covers only First Name.
- These are partial-coverage ambiguities, not ID collisions. Automated Passed results for these IDs must be displayed as partial and must not imply that every manual step passed.
