'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { evaluateReplay } = require('../../../scripts/impact/replay-history.cjs');

const baseEntry = {
  id: 'fixture',
  base: 'base-sha',
  head: 'head-sha',
  ciRun: 12345,
  ciConclusion: 'success',
  observedJobs: ['documentation', 'node', 'browsers', 'report', 'test-ledger'],
  failedJobs: []
};
const basePlan = {
  base: 'base-sha',
  head: 'head-sha',
  changedFiles: ['src/util/table.cjs'],
  selectedJobs: ['documentation', 'node', 'browsers', 'report', 'test-ledger'],
  omittedJobs: ['apache-arrow-runtime', 'pyarrow-runtime', 'transformersjs-runtime', 'runtimes', 'cloudflare-worker'],
  focusedTests: ['test/util/table.test.mjs'],
  contractFixtures: [],
  affectedAreas: ['util.table'],
  dependencyRules: ['table-dependants']
};

test('historical replay accepts selected jobs present in a successful full CI run', () => {
  const result = evaluateReplay(baseEntry, basePlan);
  assert.equal(result.passed, true);
  assert.deepEqual(result.missingSelectedJobs, []);
  assert.deepEqual(result.omittedFailedJobs, []);
});

test('historical replay fails if a selected job was absent from observed CI', () => {
  const result = evaluateReplay(baseEntry, {
    ...basePlan,
    selectedJobs: [...basePlan.selectedJobs, 'pyarrow-runtime']
  });
  assert.equal(result.passed, false);
  assert.ok(result.problems.some(problem => problem.includes('absent from historical CI')));
});

test('historical replay fails if the planner would omit a historically failed job', () => {
  const result = evaluateReplay({
    ...baseEntry,
    failedJobs: ['pyarrow-runtime']
  }, basePlan);
  assert.equal(result.passed, false);
  assert.deepEqual(result.omittedFailedJobs, ['pyarrow-runtime']);
});

test('historical replay rejects non-success or missing changed-file evidence', () => {
  const failedRun = evaluateReplay({ ...baseEntry, ciConclusion: 'cancelled' }, basePlan);
  assert.equal(failedRun.passed, false);
  const missingDiff = evaluateReplay(baseEntry, { ...basePlan, changedFiles: [] });
  assert.equal(missingDiff.passed, false);
});
