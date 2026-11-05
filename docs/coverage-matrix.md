# SauceDemo Coverage Matrix

## Scope

This matrix maps the reusable manual cases in `docs/manual-test-cases.md` to the current Playwright suite. Coverage status describes implemented assertions, not a manual or automated execution result.

Risk priority used by both documents:

- **P1** — loss of access, the core cart/purchase path, or violation of an explicit project rule.
- **P2** — important validation, session/state transitions, and common navigation with a practical workaround.
- **P3** — secondary navigation, breadth/capacity checks, or observed behavior without a confirmed business requirement.

## Manual-to-automation mapping

| Manual case | Scenario | Priority | Automated coverage | Latest automated result |
| --- | --- | --- | --- | --- |
| TC-LOGIN-001 | Valid standard-user login | P1 | Full via `SEED-LOGIN` in `tests/seed.spec.ts`; the link is explicit and is not counted as a second test. | Passed via SEED-LOGIN |
| TC-LOGIN-002 | Invalid password | P2 | Full in `tests/user-journeys.spec.js`. | Passed |
| TC-LOGIN-003 | Logout | P2 | Full implementation in `tests/remaining-regression.spec.js`. | Failed before logout because the test used the wrong ARIA role; locator corrected after the run, not re-run |
| TC-CATALOG-001 | Complete product cards | P2 | Full in `tests/remaining-regression.spec.js`. | Passed |
| TC-CATALOG-002 | All four available sort modes | P2 | Full in `tests/user-journeys.spec.js`; product-set preservation is checked after every mode. | Passed |
| TC-CATALOG-003 | Product details and return | P3 | Full implementation in `tests/remaining-regression.spec.js`. | Failed on a render-synchronization/strict-locator issue; synchronization corrected after the run, not re-run |
| TC-CART-001 | Add one product | P1 | Full in `tests/cart.spec.js`. | Passed |
| TC-CART-002 | Add two products | P1 | Full in `tests/cart002.spec.js`. | Passed |
| TC-CART-003 | Remove one product from two | P1 | Full in `tests/cart-regression.spec.js`. | Passed |
| TC-CART-004 | Continue Shopping preserves cart | P2 | Full in `tests/cart-regression.spec.js`. | Passed |
| TC-CART-005 | No duplicate Add path in normal UI | P2 | Full in `tests/remaining-regression.spec.js`; verifies that Add is unavailable and one row remains. | Passed |
| TC-CART-006 | Block checkout for an empty cart | P1 | Full mandatory check in `tests/remaining-regression.spec.js`; no exact message or blocking method is required. | Failed: current demo opened `/checkout-step-one.html` |
| TC-CART-007 | Remove final product | P1 | Full in `tests/cart-regression.spec.js`. | Passed |
| TC-CART-008 | Refresh populated cart | P2 | Full observed-behavior check in `tests/cart-regression.spec.js`. | Passed |
| TC-CART-009 | Badge and action transitions | P2 | Full in `tests/remaining-regression.spec.js`. | Passed |
| TC-CART-010 | Initially empty cart navigation | P3 | Full in `tests/remaining-regression.spec.js`. | Passed |
| TC-CART-011 | Refresh populated inventory | P3 | Full observed-behavior check in `tests/remaining-regression.spec.js`. | Passed |
| TC-CART-012 | Add all visible products | P3 | Full implementation in `tests/remaining-regression.spec.js`. | Failed because a synchronous count ran before cards rendered; wait corrected after the run, not re-run |
| TC-CHECKOUT-001 | All three required fields | P1 | Full in `tests/user-journeys.spec.js`; First Name, Last Name, and Postal Code are checked sequentially. | Passed |
| TC-CHECKOUT-002 | Complete one-product checkout | P1 | Full in `tests/user-journeys.spec.js`. | Passed |

## Automated execution evidence

Automated results below come only from the single full local Chromium run. They do not represent manual execution. The three post-run test-code corrections described above are not claimed as Passed because no second run was performed.

- **Report:** `reports/full-qa-regression-2026-11-04-chromium/results.json`
- **Start time:** `2026-11-04T18:58:37.152Z`
- **Result:** 16 Passed, 4 Failed, 0 Timed out, 0 Flaky, 0 Skipped
- **Retries:** 0

| Automated check | Result | Interpretation |
| --- | --- | --- |
| SEED-LOGIN → TC-LOGIN-001 | Passed | One service check, linked to one manual case |
| TC-LOGIN-002 | Passed | — |
| TC-LOGIN-003 | Failed | Test locator role mismatch; not evidence of a product defect |
| TC-CATALOG-001 | Passed | — |
| TC-CATALOG-002 | Passed | All four sort modes exercised |
| TC-CATALOG-003 | Failed | Test synchronization/strict-locator issue; not evidence of a product defect |
| TC-CART-001, 002, 003, 004, 005 | Passed | — |
| TC-CART-006 | Failed | Empty cart reached checkout step one, contrary to the project training requirement |
| TC-CART-007, 008, 009, 010, 011 | Passed | TC-CART-008/011 remain observed-behavior checks |
| TC-CART-012 | Failed | Test counted before render completion; not evidence of a product defect |
| TC-CHECKOUT-001 | Passed | All three required fields exercised |
| TC-CHECKOUT-002 | Passed | — |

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
| TC-CART-006 | AI agent | Chromium via Playwright | 2026-11-04 19:24:35–19:24:53 CET (UTC+01:00) | Empty cart opened `/checkout-step-one.html`; discrepancy reproduced against the training requirement. | Historical live check, separate from the later automated result |

Draft: `docs/bug-report-tc-cart-006-draft.md`. This is not labeled as a confirmed defect of the official SauceDemo application.

## Remaining project-level coverage gaps

- All 20 documented manual cases now have full automation implementations; no documented case is blocked from automation and none is intentionally partial.
- The post-run locator/wait corrections for TC-LOGIN-003, TC-CATALOG-003, and TC-CART-012 still need a future execution result. They are not converted to Passed by editing the code.
- Persistence in TC-CART-008 and TC-CART-011 remains observed behavior rather than a confirmed business requirement.
- Exact tax calculation, alternate demo users, accessibility, responsive/mobile behavior, cross-browser coverage, and non-functional performance/security checks are outside these 20 cases and need separate requirements before being added.

## ID and scope consistency notes

- No ID is reused for two unrelated scenarios.
- `SEED-LOGIN` is a service-check name, not a twenty-first manual case. Its title explicitly states that it covers TC-LOGIN-001.
- TC-CATALOG-002 now covers all four documented sort modes.
- TC-CHECKOUT-001 now covers all three documented required fields.
- Failed execution and partial coverage remain different concepts: a fully implemented case may have a Failed result.
