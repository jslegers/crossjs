'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const {
  extractGateNeeds,
  validatePolicy,
  validateDependencyClosure,
  evaluateLedger,
  run
} = require('../../scripts/ci/check-dependency-complete-gate.cjs');

test('policy on branch is well-formed', () => {
  const report = run();
  assert.equal(report.ok, true, report.failures.join('; '));
  assert.ok(report.requiredJobs.includes('node'));
  assert.ok(report.gateNeeds.includes('node'));
});

test('extractGateNeeds reads test-ledger needs list', () => {
  const workflow = fs.readFileSync(path.join(__dirname, '../../.github/workflows/ci.yml'), 'utf8');
  const needs = extractGateNeeds(workflow, 'test-ledger');
  assert.ok(needs.includes('impact-plan'));
  assert.ok(needs.includes('report'));
  assert.ok(needs.includes('browsers'));
});

test('validateDependencyClosure fails when a required job is missing from needs', () => {
  const policy = {
    schema_version: 1,
    gate_job: 'gate',
    required_jobs: ['a', 'b']
  };
  const workflow = [
    'jobs:',
    '  gate:',
    '    needs:',
    '      - a',
    '    runs-on: ubuntu-24.04'
  ].join('\n');
  const result = validateDependencyClosure(policy, workflow);
  assert.deepEqual(result.needs, ['a']);
  assert.ok(result.failures.some(f => f.includes('"b"')));
});

test('evaluateLedger fails closed on required failure and missing provenance', () => {
  const policy = {
    required_jobs: ['node', 'browsers'],
    failure_results: ['failure', 'cancelled', 'timed_out'],
    provenance_fields: ['commit', 'runId', 'jobs']
  };
  const { failures } = evaluateLedger(policy, {
    runId: '1',
    jobs: {
      node: { result: 'failure' },
      browsers: { result: 'success' }
    }
  });
  assert.ok(failures.some(f => f.includes('node') && f.includes('failure')));
  assert.ok(failures.some(f => f.includes('commit')));
});

test('evaluateLedger accepts success and intentional skips', () => {
  const policy = {
    required_jobs: ['node', 'browsers'],
    failure_results: ['failure', 'cancelled', 'timed_out'],
    provenance_fields: ['commit', 'runId']
  };
  const { failures } = evaluateLedger(policy, {
    commit: 'abc',
    runId: '9',
    jobs: {
      node: { result: 'success' },
      browsers: { result: 'skipped' }
    }
  });
  assert.deepEqual(failures, []);
});

test('validatePolicy rejects empty required_jobs', () => {
  const failures = validatePolicy({ schema_version: 1, gate_job: 'x', required_jobs: [] });
  assert.ok(failures.length > 0);
});

test('run with synthetic failing ledger exits closed', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eng-ci-'));
  const ledgerPath = path.join(dir, 'ledger.json');
  fs.writeFileSync(ledgerPath, JSON.stringify({
    commit: 'deadbeef',
    runId: '42',
    runAttempt: 1,
    event: 'push',
    ref: 'refs/heads/dev',
    jobs: {
      'impact-plan': { result: 'success' },
      documentation: { result: 'success' },
      'apache-arrow-runtime': { result: 'skipped' },
      'pyarrow-runtime': { result: 'skipped' },
      node: { result: 'failure' },
      'focused-node': { result: 'skipped' },
      'vendor-provenance': { result: 'success' },
      browsers: { result: 'skipped' },
      'transformersjs-runtime': { result: 'skipped' },
      runtimes: { result: 'skipped' },
      'cloudflare-worker': { result: 'skipped' },
      report: { result: 'skipped' }
    }
  }));
  const report = run({ ledgerPath });
  assert.equal(report.ok, false);
  assert.ok(report.failures.some(f => f.includes('node') && f.includes('failure')));
});
