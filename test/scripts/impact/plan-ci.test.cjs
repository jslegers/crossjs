'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  JOBS,
  normalizePath,
  classifyPath,
  buildPlan
} = require('../../../scripts/impact/plan-ci.cjs');

const catalog = {
  audits: [
    {
      id: 'arrow-conformance',
      scriptFile: 'scripts/verify-arrow-fixtures.cjs',
      testFiles: ['test/util/arrow-apache-arrow-runtime.test.mjs'],
      ciJobs: ['apache-arrow-runtime', 'pyarrow-runtime', 'node']
    },
    {
      id: 'public-api',
      scriptFile: 'scripts/audit-public-api.cjs',
      testFiles: ['test/scripts/audit-public-api.test.cjs'],
      ciJobs: ['documentation', 'node']
    }
  ]
};

test('normalizes Git path separators without accepting parent traversal', () => {
  assert.equal(normalizePath('.\\docs\\guide.md'), 'docs/guide.md');
  assert.equal(classifyPath('../outside.js', catalog).tier, 'T3');
});

test('documentation-only changes retain documentation and ledger jobs only', () => {
  const plan = buildPlan(['docs/README.md', 'CONTRIBUTING.md'], { catalog });
  assert.equal(plan.tier, 'T0');
  assert.deepEqual(plan.selectedJobs, ['documentation', 'test-ledger']);
  assert.deepEqual(plan.omittedJobs, JOBS.filter(job => !plan.selectedJobs.includes(job)));
  assert.equal(plan.fallback, false);
});

test('declaration changes select the TypeScript gate without the full runtime matrix', () => {
  const plan = buildPlan(['types/util.d.ts', 'conformance/typescript-contracts/util.mts'], { catalog });
  assert.equal(plan.tier, 'T2');
  assert.deepEqual(plan.selectedJobs, ['documentation', 'test-ledger']);
});

test('shared storage and table source selects platform and Arrow interoperability jobs', () => {
  const plan = buildPlan(['src/util/storage.cjs', 'src/util/table.mjs'], { catalog });
  assert.deepEqual(plan.selectedJobs, [
    'documentation',
    'apache-arrow-runtime',
    'pyarrow-runtime',
    'node',
    'browsers',
    'runtimes',
    'cloudflare-worker',
    'report',
    'test-ledger'
  ]);
  assert.equal(plan.tier, 'T3');
});

test('ML source selects Transformers.js interoperability', () => {
  const plan = buildPlan(['src/util/ml/tensor.cjs'], { catalog });
  assert.ok(plan.selectedJobs.includes('transformersjs-runtime'));
  assert.ok(plan.selectedJobs.includes('node'));
  assert.ok(plan.selectedJobs.includes('browsers'));
});

test('audit catalog maps a changed fixture to its declared CI jobs', () => {
  const decision = classifyPath('test/util/arrow-apache-arrow-runtime.test.mjs', catalog);
  assert.match(decision.reason, /arrow-conformance/);
  assert.deepEqual(decision.jobs, ['apache-arrow-runtime', 'pyarrow-runtime', 'node']);
});

test('unknown paths fail closed to the full CI matrix', () => {
  const plan = buildPlan(['mystery/new-runtime-adapter.js'], { catalog });
  assert.equal(plan.fallback, true);
  assert.deepEqual(plan.selectedJobs, JOBS);
  assert.deepEqual(plan.omittedJobs, []);
});

test('workflow, package and planner changes require full validation', () => {
  for (const file of ['.github/workflows/ci.yml', 'package.json', 'scripts/impact/plan-ci.cjs']) {
    assert.deepEqual(classifyPath(file, catalog).jobs, JOBS);
  }
});

test('unclassified script-test paths fail closed rather than being silently omitted', () => {
  const plan = buildPlan(['test/scripts/new-check.test.cjs'], { catalog });
  assert.equal(plan.fallback, true);
  assert.deepEqual(plan.selectedJobs, JOBS);
});

test('audit catalog entries are used for their exact script and test paths', () => {
  const decision = classifyPath('scripts/verify-arrow-fixtures.cjs', catalog);
  assert.deepEqual(decision.jobs, ['apache-arrow-runtime', 'pyarrow-runtime', 'node']);
});

test('plans are stable regardless of changed-path input order', () => {
  const a = buildPlan(['src/util/table.cjs', 'docs/README.md'], { catalog });
  const b = buildPlan(['docs/README.md', 'src/util/table.cjs'], { catalog });
  assert.deepEqual(a.selectedJobs, b.selectedJobs);
  assert.deepEqual(a.changedFiles, b.changedFiles);
});
