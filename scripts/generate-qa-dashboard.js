#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');

const reportPath = process.argv[2] || 'run-results/results.json';
const outputPath = process.argv[3] || 'docs/qa-dashboard.html';
const manualCasesPath = process.env.QA_MANUAL_CASES || 'docs/manual-test-cases.md';
const evidencePath = process.env.QA_DASHBOARD_DATA || 'docs/qa-dashboard-data.json';
const templatePath = process.env.QA_DASHBOARD_TEMPLATE || 'docs/qa-dashboard.html';

function cleanMarkdown(value) {
  return String(value || '')
    .replaceAll('**', '')
    .replaceAll(String.fromCharCode(96), '')
    .trim();
}

function parseManualCases(markdown) {
  const headings = [...markdown.matchAll(/^### (TC-[A-Z]+-\d{3}) — (.+)$/gm)];

  return headings.map((heading, index) => {
    const blockStart = heading.index;
    const blockEnd = headings[index + 1]?.index ?? markdown.length;
    const block = markdown.slice(blockStart, blockEnd);
    const readField = (field) => {
      const match = block.match(new RegExp('^- \\*\\*' + field + ':\\*\\* (.+)$', 'm'));
      return cleanMarkdown(match?.[1] || '');
    };
    const steps = [...block.matchAll(/^\|\s*\d+\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|$/gm)]
      .map((match) => [
        cleanMarkdown(match[1]),
        cleanMarkdown(match[2]),
        cleanMarkdown(match[3]),
      ]);
    const areaCode = heading[1].match(/^TC-([A-Z]+)-/)?.[1] || 'OTHER';
    const area = areaCode.charAt(0) + areaCode.slice(1).toLowerCase();

    return {
      id: heading[1],
      name: cleanMarkdown(heading[2]),
      area,
      type: readField('Type'),
      priority: readField('Priority'),
      expectationBasis: readField('Expectation basis'),
      preconditions: readField('Preconditions'),
      testData: readField('Test data'),
      steps,
    };
  });
}

function collectReportTests(report) {
  const tests = [];

  function visit(suite) {
    for (const child of suite.suites || []) visit(child);
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        const results = test.results || [];
        const finalAttempt = results.at(-1);
        tests.push({
          title: spec.title,
          project: test.projectName || '',
          expectedStatus: test.status || 'unknown',
          attemptStatus: finalAttempt?.status || (test.status === 'skipped' ? 'skipped' : 'notRun'),
          attempts: results.length,
          retryAttempts: results.filter((result) => (result.retry || 0) > 0).length,
        });
      }
    }
  }

  for (const suite of report.suites || []) visit(suite);
  return tests;
}

function resultLabel(test) {
  if (test.expectedStatus === 'flaky') return 'Flaky (passed after retry)';
  const labels = {
    passed: 'Passed',
    failed: 'Failed',
    timedOut: 'Timed out',
    skipped: 'Skipped',
    interrupted: 'Interrupted',
    notRun: 'Not run',
  };
  return labels[test.attemptStatus] || test.attemptStatus;
}

function resultState(label) {
  if (label === 'Passed') return 'passed';
  if (label === 'Skipped' || label === 'Not run') return 'skipped';
  if (label.startsWith('Flaky')) return 'partial';
  return 'failed';
}

function readReport(filePath) {
  const resolved = path.resolve(filePath);

  if (!fs.existsSync(resolved)) {
    return {
      available: false,
      error: 'The Playwright JSON report was not found.',
      tests: [],
      stats: null,
      startTime: null,
    };
  }

  try {
    const report = JSON.parse(fs.readFileSync(resolved, 'utf8'));
    return {
      available: true,
      error: null,
      tests: collectReportTests(report),
      stats: report.stats || null,
      startTime: report.stats?.startTime || null,
    };
  } catch (error) {
    return {
      available: false,
      error: 'The Playwright JSON report could not be read: ' + error.message,
      tests: [],
      stats: null,
      startTime: null,
    };
  }
}

function buildDashboardData(manualCases, evidence, report) {
  const caseResults = new Map();
  const seedTests = [];

  for (const test of report.tests) {
    if (test.title.includes('SEED-LOGIN')) {
      seedTests.push({ ...test, label: resultLabel(test) });
      continue;
    }
    const id = test.title.match(/^(TC-[A-Z]+-\d{3}):/)?.[1];
    if (id) caseResults.set(id, { ...test, label: resultLabel(test) });
  }

  const cases = manualCases.map((manualCase) => {
    const manual = evidence.manualResults?.[manualCase.id] || {};
    const agent = evidence.agentVerifications?.[manualCase.id] || {};
    const seedCoverageName = evidence.seedCoverage?.[manualCase.id];
    const linkedSeed = seedCoverageName
      ? seedTests.find((test) => test.title.includes(seedCoverageName))
      : null;
    const automated = caseResults.get(manualCase.id) || linkedSeed;
    const partialNote = evidence.partialAutomation?.[manualCase.id];
    let autoState = 'none';
    let autoResult;
    let coverageState = 'none';
    let coverageResult = 'Нет покрытия в указанном отчёте';

    if (!report.available) {
      autoResult = 'Отчёт недоступен; автоматический результат не назначен';
    } else if (!automated) {
      autoResult = evidence.noSeparateResultNotes?.[manualCase.id] || 'Нет отдельного результата';
    } else {
      autoState = resultState(automated.label);
      autoResult = linkedSeed
        ? automated.label + ' · ' + seedCoverageName
        : automated.label;
      coverageState = partialNote ? 'partial' : 'full';
      coverageResult = partialNote
        ? 'Частичное — ' + partialNote
        : (linkedSeed ? 'Полное · связано с ' + seedCoverageName : 'Полное');
    }

    return {
      ...manualCase,
      manualResult: manual.status || null,
      manualObservation: manual.observation || null,
      manualSource: manual.source || null,
      qaAssessment: manual.qaAssessment || null,
      qaSource: manual.qaSource || null,
      requirementNote: manual.requirementNote || null,
      agentVerification: agent.result || null,
      agentVerificationSource: agent.source || null,
      agentVerificationNotice: agent.notice || null,
      autoState,
      autoResult,
      coverageState,
      coverageResult,
    };
  });

  const labels = report.tests.map(resultLabel);
  const count = (label) => labels.filter((value) => value === label).length;
  const sourceKind = process.env.QA_REPORT_LABEL
    || (process.env.GITHUB_ACTIONS === 'true'
      ? 'GitHub Actions Chromium run'
      : 'Local saved Chromium report');

  return {
    generatedAt: new Date().toISOString(),
    report: {
      available: report.available,
      path: reportPath,
      sourceKind,
      startTime: report.startTime,
      error: report.error,
      total: report.tests.length,
      passed: count('Passed'),
      failed: count('Failed'),
      timedOut: count('Timed out'),
      flaky: labels.filter((label) => label.startsWith('Flaky')).length,
      skipped: count('Skipped'),
      retries: report.tests.reduce((sum, test) => sum + test.retryAttempts, 0),
    },
    seedLogin: {
      count: seedTests.length,
      result: seedTests.length ? seedTests.map((test) => test.label).join(', ') : 'Not available',
    },
    automatedChecksExcludingSeed: report.tests.length - seedTests.length,
    agentVerifications: Object.entries(evidence.agentVerifications || {}).map(([id, value]) => ({
      id,
      ...value,
    })),
    cases,
  };
}

function injectData(template, data) {
  const serialized = JSON.stringify(data).replaceAll('</script', '<\\/script');
  const block = [
    '    /* DASHBOARD_DATA_START */',
    '    const dashboardData = ' + serialized + ';',
    "    const NOT_PROVIDED = 'Результат не предоставлен';",
    "    const NO_AUTO = 'Нет отдельного результата';",
    '    const cases = dashboardData.cases;',
    '    /* DASHBOARD_DATA_END */',
    '',
  ].join('\n');
  const marked = /    \/\* DASHBOARD_DATA_START \*\/[\s\S]*?    \/\* DASHBOARD_DATA_END \*\/\n*/;

  if (marked.test(template)) return template.replace(marked, block);

  const legacy = /    const NOT_PROVIDED =[\s\S]*?(?=    const rows =)/;
  if (!legacy.test(template)) {
    throw new Error('Dashboard data block was not found in the HTML template.');
  }
  return template.replace(legacy, block);
}

const manualMarkdown = fs.readFileSync(path.resolve(manualCasesPath), 'utf8');
const evidence = JSON.parse(fs.readFileSync(path.resolve(evidencePath), 'utf8'));
const template = fs.readFileSync(path.resolve(templatePath), 'utf8');
const manualCases = parseManualCases(manualMarkdown);
const report = readReport(reportPath);
const dashboardData = buildDashboardData(manualCases, evidence, report);
const html = injectData(template, dashboardData);

fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });
fs.writeFileSync(path.resolve(outputPath), html, 'utf8');

console.log(
  'QA dashboard generated: ' + outputPath
    + ' (' + manualCases.length + ' manual cases; report '
    + (report.available ? 'loaded' : 'unavailable') + ')',
);
