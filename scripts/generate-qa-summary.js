#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');

const reportPath = process.argv[2] || 'run-results/results.json';

function escapeMarkdown(value) {
  return String(value)
    .replaceAll('|', '\\|')
    .replaceAll('\r', ' ')
    .replaceAll('\n', ' ');
}

function collectTests(report) {
  const collected = [];

  function visitSuite(suite) {
    for (const child of suite.suites || []) {
      visitSuite(child);
    }

    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        const results = test.results || [];
        const finalAttempt = results.at(-1);
        const retryAttempts = results.filter((result) => (result.retry || 0) > 0).length;

        collected.push({
          title: spec.title,
          file: spec.file || '',
          project: test.projectName || '',
          expectedStatus: test.status || 'unknown',
          attemptStatus: finalAttempt?.status || (test.status === 'skipped' ? 'skipped' : 'notRun'),
          attempts: results.length,
          retryAttempts,
          repeatEachIndex: test.repeatEachIndex || 0,
        });
      }
    }
  }

  for (const suite of report.suites || []) {
    visitSuite(suite);
  }

  return collected;
}

function resultLabel(test) {
  if (test.expectedStatus === 'flaky') {
    return 'Flaky (passed after retry)';
  }

  const labels = {
    passed: 'Passed',
    failed: 'Failed',
    timedOut: 'Timed out',
    skipped: 'Skipped',
    interrupted: 'Interrupted',
    notRun: 'Not run',
  };

  return labels[test.attemptStatus] || escapeMarkdown(test.attemptStatus);
}

function summaryTable(tests) {
  const labels = tests.map(resultLabel);
  const count = (label) => labels.filter((value) => value === label).length;
  const flaky = labels.filter((value) => value.startsWith('Flaky')).length;
  const known = ['Passed', 'Failed', 'Timed out', 'Skipped', 'Interrupted', 'Not run'];
  const other = labels.filter(
    (value) => !known.includes(value) && !value.startsWith('Flaky'),
  ).length;

  return [
    '| Metric | Count |',
    '| --- | ---: |',
    `| Total | ${tests.length} |`,
    `| Passed | ${count('Passed')} |`,
    `| Failed | ${count('Failed')} |`,
    `| Timed out | ${count('Timed out')} |`,
    `| Flaky | ${flaky} |`,
    `| Skipped | ${count('Skipped')} |`,
    `| Interrupted | ${count('Interrupted')} |`,
    `| Not run / other | ${count('Not run') + other} |`,
    `| Retry attempts | ${tests.reduce((sum, test) => sum + test.retryAttempts, 0)} |`,
  ].join('\n');
}

function testTable(tests, emptyMessage) {
  if (tests.length === 0) {
    return emptyMessage;
  }

  const rows = tests.map((test) => {
    const repeat = test.repeatEachIndex > 0 ? ` (repeat ${test.repeatEachIndex + 1})` : '';
    return `| ${escapeMarkdown(test.title)} | ${resultLabel(test)} | ${test.attempts || 0}${repeat} | ${escapeMarkdown(test.project || '—')} |`;
  });

  return [
    '| Check | Result | Attempts | Project |',
    '| --- | --- | ---: | --- |',
    ...rows,
  ].join('\n');
}

function buildSummary(report, sourcePath) {
  const tests = collectTests(report);
  const seedTests = tests.filter((test) => test.title.includes('SEED-LOGIN'));
  const cartTests = tests.filter((test) => test.title.includes('TC-CART-'));
  const loginTests = tests.filter(
    (test) => test.title.includes('TC-LOGIN-') && !test.title.includes('SEED-LOGIN'),
  );
  const catalogTests = tests.filter((test) => test.title.includes('TC-CATALOG-'));
  const checkoutTests = tests.filter((test) => test.title.includes('TC-CHECKOUT-'));
  const classifiedTests = new Set([
    ...seedTests,
    ...cartTests,
    ...loginTests,
    ...catalogTests,
    ...checkoutTests,
  ]);
  const otherTests = tests.filter((test) => !classifiedTests.has(test));
  const skipped = tests.filter((test) => resultLabel(test) === 'Skipped');
  const retried = tests.filter((test) => test.retryAttempts > 0);
  const repeated = tests.filter((test) => test.repeatEachIndex > 0);
  const durationSeconds = Number.isFinite(report.stats?.duration)
    ? (report.stats.duration / 1000).toFixed(1)
    : 'unknown';

  const retryDetails = retried.length
    ? retried
        .map((test) => `- ${escapeMarkdown(test.title)}: ${test.retryAttempts} retry attempt(s)`)
        .join('\n')
    : 'No retry attempts were recorded.';
  const repeatDetails = repeated.length
    ? repeated
        .map((test) => `- ${escapeMarkdown(test.title)}: repeat index ${test.repeatEachIndex}`)
        .join('\n')
    : 'No repeatEach executions were recorded.';

  return [
    '# QA test summary',
    '',
    `Source: \`${escapeMarkdown(sourcePath)}\``,
    `Duration: ${durationSeconds} seconds`,
    '',
    '## Overall status',
    '',
    summaryTable(tests),
    '',
    '## Cart checks',
    '',
    testTable(cartTests, 'No cart checks were found in the report.'),
    '',
    '## Login checks',
    '',
    testTable(loginTests, 'No login checks were found in the report.'),
    '',
    '## Catalog checks',
    '',
    testTable(catalogTests, 'No catalog checks were found in the report.'),
    '',
    '## Checkout checks',
    '',
    testTable(checkoutTests, 'No checkout checks were found in the report.'),
    '',
    '## SEED-LOGIN',
    '',
    testTable(seedTests, 'SEED-LOGIN was not found in the report.'),
    '',
    ...(otherTests.length
      ? ['## Other checks', '', testTable(otherTests, 'No other checks were found.'), '']
      : []),
    '## Skipped checks',
    '',
    skipped.length
      ? skipped.map((test) => `- ${escapeMarkdown(test.title)}`).join('\n')
      : 'No skipped checks were recorded.',
    '',
    '## Retries and repeats',
    '',
    retryDetails,
    '',
    repeatDetails,
    '',
    '> Failed or timed-out checks are test results only. Their cause requires separate analysis; this summary does not classify them as product defects.',
    '',
  ].join('\n');
}

function unavailableSummary(sourcePath, reason) {
  return [
    '# QA test summary',
    '',
    `> ⚠️ Playwright JSON report is unavailable at \`${escapeMarkdown(sourcePath)}\`.`,
    '',
    reason,
    '',
    'No test results can be summarized for this run.',
    '',
  ].join('\n');
}

function publish(markdown) {
  process.stdout.write(markdown);

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown, 'utf8');
  }
}

try {
  const resolvedPath = path.resolve(reportPath);

  if (!fs.existsSync(resolvedPath)) {
    publish(unavailableSummary(reportPath, 'The report file was not created or could not be found.'));
    process.exitCode = 0;
  } else {
    const report = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
    publish(buildSummary(report, reportPath));
  }
} catch (error) {
  publish(
    unavailableSummary(
      reportPath,
      `The report could not be read: ${escapeMarkdown(error.message)}`,
    ),
  );
  process.exitCode = 0;
}

