# SauceDemo QA Automation Portfolio Project

This repository is a training QA project for the public [SauceDemo](https://www.saucedemo.com/) application. It combines reusable manual test cases, risk-based priorities, traceability between manual and automated checks, Playwright tests, CI execution, and human-readable reports.

The project demonstrates a structured testing workflow rather than complete product coverage. It focuses on selected login, catalog, cart, and checkout behavior in desktop Chromium. Accessibility, responsive behavior, security, performance, alternate users, and broad cross-browser coverage are outside the current scope.

## Test scope

The documented suite contains 20 test cases:

- **Login:** valid login, invalid credentials, and logout.
- **Catalog:** product-card data, all available sorting modes, and product-detail navigation.
- **Cart:** add/remove flows, cart state transitions, duplicate prevention through the UI, refresh behavior, empty-cart navigation, and adding every currently visible product.
- **Checkout:** required-field validation and a complete one-product purchase flow.

The automation also includes `SEED-LOGIN`, a service smoke check explicitly mapped to `TC-LOGIN-001`. Observed SauceDemo behavior is kept separate from confirmed project rules so that a current demo implementation is not automatically treated as a business requirement.

Detailed project artifacts:

- [Manual test cases](docs/manual-test-cases.md)
- [Manual-to-automation coverage matrix](docs/coverage-matrix.md)
- [QA dashboard](docs/qa-dashboard.html)
- [TC-CART-006 draft bug report](docs/bug-report-tc-cart-006-draft.md)

## Latest confirmed CI execution

The latest confirmed GitHub Actions run was executed in **Chromium on November 5, 2026**:

| Checks | Passed | Failed | Skipped |
| ---: | ---: | ---: | ---: |
| 20 | 19 | 1 | 0 |

This is the result of that specific run, not a permanent or live project status. Results can change when the application, test data, environment, requirements, or test code changes.

The failed check was `TC-CART-006`, described below. The other 19 checks passed in that run.

## TC-CART-006: empty-cart checkout rule

This project uses a **training requirement** stating that checkout must be blocked when the cart is empty. The requirement does not prescribe a specific blocking mechanism: the Checkout control may be disabled, or the application may prevent navigation after it is selected.

On the public SauceDemo site, selecting Checkout with an empty cart opens `/checkout-step-one.html` and displays the checkout information form. Therefore, `TC-CART-006` fails because the observed public-demo behavior differs from the project-specific training requirement.

This result is intentionally visible and is not skipped or weakened to make the suite green. It must not be presented as a confirmed defect in the official SauceDemo product. The existing [draft report](docs/bug-report-tc-cart-006-draft.md) records the discrepancy for training and triage purposes.

## Tools and configuration

- **Playwright 1.62.1** for browser automation and assertions
- **Node.js 22+** as the runtime
- **Chromium** as the configured browser project
- **GitHub Actions** for CI execution on pushes, pull requests, and manual dispatches
- **HTML and JSON reporters** for detailed execution evidence
- **Screenshots and traces** retained for failed tests
- Custom Node.js scripts for the GitHub Actions job summary and QA dashboard

The suite runs sequentially with one worker, no retries, a 30-second per-test timeout, and a five-minute global timeout. These values are defined in [`playwright.config.js`](playwright.config.js).

## Project structure

```text
.
├── .github/workflows/playwright.yml   # Chromium CI workflow and report artifacts
├── docs/
│   ├── manual-test-cases.md           # Reusable manual scenarios and evidence rules
│   ├── coverage-matrix.md             # Manual-to-automation traceability
│   ├── qa-dashboard.html              # Static QA dashboard
│   └── bug-report-tc-cart-006-draft.md
├── scripts/
│   ├── generate-qa-summary.js         # GitHub Actions step summary
│   └── generate-qa-dashboard.js       # Dashboard generation from Playwright JSON
├── tests/                             # Playwright specifications
├── package.json                       # Commands and dependencies
└── playwright.config.js               # Browser, timeout, artifact, and reporter settings
```

## Local setup

Install Node.js 22 or later, then install the project dependencies and Chromium:

```bash
npm ci
npx playwright install chromium
```

The tests use the public `standard_user` / `secret_sauce` demo account shown by SauceDemo. Do not add personal credentials to the repository.

## Running the tests

Run the complete configured suite in Chromium:

```bash
npm test -- --project=chromium
```

Useful alternatives:

```bash
npm run test:list
npm run test:smoke
npm test -- --project=chromium --headed
```

Because `TC-CART-006` captures the training-requirement discrepancy described above, a complete run against the current public demo may exit with one expected test failure. The failure should still be reviewed rather than treated as an automatically accepted result.

## Reports and dashboard

The default local run writes:

- HTML report: `playwright-report/`
- JSON report: `run-results/results.json`
- Failure artifacts: `test-results/`

Open the default HTML report with:

```bash
npm run test:report
```

To open a saved report from a dated run:

```bash
npx playwright show-report reports/full-qa-regression-2026-11-05-chromium/html
```

Regenerate the dashboard from a JSON report with:

```bash
node scripts/generate-qa-dashboard.js \
  reports/full-qa-regression-2026-11-05-chromium/results.json \
  docs/qa-dashboard.html
```

The GitHub Actions workflow publishes the Playwright HTML report, JSON report, and generated QA dashboard as separate artifacts. CI artifacts are retained for 14 days.

## Development note

AI tools assisted with parts of the project, including test and documentation development. The repository is presented as an AI-assisted QA portfolio project and does not claim that all code was written manually.
