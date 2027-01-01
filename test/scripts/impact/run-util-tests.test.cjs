'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const runner = path.resolve(__dirname, '../../../scripts/run-util-tests.cjs');

test('utility runner rejects paths outside the supported utility test class', () => {
  const result = spawnSync(process.execPath, [runner, 'test/web/dom.test.mjs'], { encoding: 'utf8' });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unsupported utility test path/);
});

test('utility runner rejects missing focused test files', () => {
  const result = spawnSync(process.execPath, [runner, 'test/util/does-not-exist.test.mjs'], { encoding: 'utf8' });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /does not exist or escapes the test directory/);
});

test('utility runner rejects nested paths that cannot be represented by its file runner', () => {
  const result = spawnSync(process.execPath, [runner, 'test/util/nested/example.test.mjs'], { encoding: 'utf8' });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unsupported utility test path/);
});
