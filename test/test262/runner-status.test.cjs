'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');

const statusScript = path.join(__dirname, '../../conformance/test262/status.cjs');

function runStatus(summary) {
  const result = spawnSync(process.execPath, [statusScript, JSON.stringify(summary)], {
    encoding: 'utf8'
  });
  assert.ifError(result.error);
  return result.status;
}

function totals(overrides = {}) {
  return { total: 10, passed: 10, failed: 0, skipped: 0, ...overrides };
}

test('a failing ESM Test262 run exits nonzero', () => {
  assert.equal(runStatus({ esm: totals({ passed: 9, failed: 1 }), cjs: totals() }), 1);
});

test('a failing CommonJS Test262 run exits nonzero', () => {
  assert.equal(runStatus({ esm: totals(), cjs: totals({ passed: 8, failed: 2 }) }), 1);
});

test('an empty or missing polyfill variant cannot be reported as success', () => {
  assert.equal(runStatus({ esm: totals(), cjs: totals({ total: 0, passed: 0 }) }), 1);
  assert.equal(runStatus({ esm: totals() }), 1);
});

test('native-only host failures do not mask a passing polyfill result', () => {
  assert.equal(runStatus({ native: totals({ passed: 4, failed: 6 }), esm: totals(), cjs: totals() }), 0);
});
