'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  typeTargets, wildcardTypeTargets, isRequiredScope, buildInventory, generatedEntrypoints
} = require('../../scripts/test-typescript-contracts.cjs');

test('collects top-level and conditional browser declaration targets', () => {
  assert.deepEqual(typeTargets({
    types: './types/node.d.ts',
    browser: { types: './types/node-browser.d.ts', import: './src/browser.mjs' },
    import: './src/node.mjs'
  }), ['./types/node.d.ts', './types/node-browser.d.ts']);
});

test('resolves wildcard declaration targets for concrete package subpaths', () => {
  const exportsMap = {
    './es/*': { types: './types/es/*.d.ts', import: './src/es/*.mjs' },
    './util/runtime/*': { types: './types/runtime.d.ts', import: './src/util/runtime/*.mjs' }
  };
  assert.deepEqual(wildcardTypeTargets(exportsMap, './es/array-at'), ['./types/es/array-at.d.ts']);
  assert.deepEqual(wildcardTypeTargets(exportsMap, './util/runtime/worker'), ['./types/runtime.d.ts']);
});

test('requires declaration contracts for every ES, Node, Web-polyfill and util export', () => {
  assert.equal(isRequiredScope('./es/array-at'), true);
  assert.equal(isRequiredScope('./web/polyfills/fetch'), true);
  assert.equal(isRequiredScope('./node/process'), true);
  assert.equal(isRequiredScope('./util'), true);
  assert.equal(isRequiredScope('./util/series'), true);
  assert.equal(isRequiredScope('./node/http'), true);
  const inventory = buildInventory({
    exports: {
      './es/array-at': { import: './src/es/array-at.mjs' },
      './es/*': { types: './types/es/*.d.ts' },
      './util/series': { types: './types/util.d.ts' },
      './web/polyfills/fetch': { types: './types/web-polyfills/fetch.d.ts' },
      './node/process': { import: './src/node/process.mjs' },
      './node/*': { types: './types/node/*.d.ts' }
    }
  }, () => true);
  assert.deepEqual(inventory.failures, []);
  assert.equal(inventory.rows.length, 4);
  assert.deepEqual(inventory.declarations, [
    './types/es/array-at.d.ts',
    './types/node/process.d.ts',
    './types/util.d.ts',
    './types/web-polyfills/fetch.d.ts'
  ]);
});

test('reports missing declaration targets rather than silently skipping them', () => {
  const inventory = buildInventory({
    exports: { './util/new-api': { import: './src/util/new-api.mjs' } }
  }, () => true);
  assert.deepEqual(inventory.failures, [{
    key: './util/new-api',
    reason: 'missing TypeScript declaration target'
  }]);
});

test('reports declaration files that do not exist', () => {
  const inventory = buildInventory({
    exports: { './util/new-api': { types: './types/missing.d.ts' } }
  }, () => false);
  assert.deepEqual(inventory.failures, [{
    key: './util/new-api',
    declaration: './types/missing.d.ts',
    reason: 'declaration target does not exist'
  }]);
});

test('generates package self-reference imports as well as declaration-file imports', () => {
  const output = generatedEntrypoints([
    { key: './util', declarations: ['./types/util.d.ts'] },
    { key: './es/array-at', declarations: ['./types/es/array-at.d.ts'] },
    { key: './node/process', declarations: ['./types/node/process.d.ts'] }
  ], ['./types/util.d.ts', './types/es/array-at.d.ts']);
  assert.match(output, /from "crossjs\/util"/);
  assert.match(output, /from "crossjs\/es\/array-at"/);
  assert.match(output, /from "crossjs\/node\/process"/);
  assert.match(output, /from "..\/types\/util"/);
});


test('includes design-only Earth declarations in the strict TypeScript compiler input', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const script = fs.readFileSync(path.join(__dirname, '../../scripts/test-typescript-contracts.cjs'), 'utf8');
  assert.match(script, /conformance\/earth\/core-geodesy-contracts\.d\.ts/);
  assert.match(script, /conformance\/earth\/geometry-contracts\.d\.ts/);
});


test('checks Earth design declarations without skipLibCheck', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const script = fs.readFileSync(path.join(__dirname, '../../scripts/test-typescript-contracts.cjs'), 'utf8');
  assert.match(script, /const earthArgs =/);
  assert.match(script, /earthDesignDeclarations: 'strict-check-passed'/);
});


test('includes Earth usage fixtures in the full declaration check', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const script = fs.readFileSync(path.join(__dirname, '../../scripts/test-typescript-contracts.cjs'), 'utf8');
  assert.match(script, /conformance\/earth\/contracts\.mts/);
});


test('includes Earth discretization declarations in the full type check', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const script = fs.readFileSync(path.join(__dirname, '../../scripts/test-typescript-contracts.cjs'), 'utf8');
  assert.match(script, /conformance\/earth\/discretization-contracts\.d\.ts/);
});

test('strict Earth declaration pass covers every contract and usage fixture', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const script = fs.readFileSync(path.join(__dirname, '../../scripts/test-typescript-contracts.cjs'), 'utf8');
  const strictPass = script.slice(script.indexOf('const earthArgs ='), script.indexOf('const earthResult ='));
  for (const file of [
    'core-geodesy-contracts.d.ts',
    'geometry-contracts.d.ts',
    'discretization-contracts.d.ts',
    'tessellation-contracts.d.ts',
    'spatial-contracts.d.ts',
    'contracts.mts'
  ]) assert.ok(strictPass.includes(file), 'strict Earth pass must include ' + file);
});
