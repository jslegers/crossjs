'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const parseNpmPackOutput = require('../../scripts/lib/parse-npm-pack-output.cjs');

test('parses a clean npm pack JSON array', () => {
  const pack = [{ name: 'crossjs', files: [{ path: 'package.json' }] }];
  assert.deepEqual(parseNpmPackOutput(JSON.stringify(pack)), pack);
});

test('extracts npm pack JSON after lifecycle-hook output', () => {
  const pack = [{ name: 'crossjs', files: [{ path: 'src/file[one].js' }] }];
  const output = 'Git hooks enabled: pre-commit\n' + JSON.stringify(pack) + '\n';
  assert.deepEqual(parseNpmPackOutput(output), pack);
});

test('ignores closing brackets inside JSON strings', () => {
  const pack = [{ name: 'crossjs', files: [{ path: 'src/file].js', note: 'array ] marker' }] }];
  const output = 'prepare hook output\n' + JSON.stringify(pack);
  assert.deepEqual(parseNpmPackOutput(output), pack);
});

test('rejects output without a valid JSON array', () => {
  assert.throws(() => parseNpmPackOutput('npm pack failed'), /valid JSON array/);
});
