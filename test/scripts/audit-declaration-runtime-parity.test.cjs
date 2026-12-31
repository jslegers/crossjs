'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  splitSpecifiers,
  extractDeclarationExports,
  extractRuntimeExports,
  compareDeclarationRuntime
} = require('../../scripts/audit-declaration-runtime-parity.cjs');

test('parses aliases and excludes explicitly type-only specifiers', () => {
  assert.deepEqual(splitSpecifiers('run, type Options, Original as Renamed'), [
    { name: 'run', typeOnly: false },
    { name: 'Options', typeOnly: true },
    { name: 'Renamed', typeOnly: false }
  ]);
});

test('collects runtime declarations and named re-exports but not type aliases', () => {
  const result = extractDeclarationExports(`
    export interface Options { enabled: boolean }
    export type Mode = 'a' | 'b';
    export declare function run(): void;
    export { helper, type Internal, Source as Public } from './runtime';
  `);
  assert.deepEqual(result.names, ['Public', 'helper', 'run']);
  assert.deepEqual(result.unsupported, []);
});

test('extracts generated ESM named exports', () => {
  assert.deepEqual(extractRuntimeExports('export default module.exports;\nexport const { alpha, beta } = module.exports;'), ['alpha', 'beta']);
});

test('reports both declaration-only and runtime-only names', () => {
  const result = compareDeclarationRuntime(
    'export { alpha, stale } from \'./runtime\';',
    'export const { alpha, fresh } = module.exports;'
  );
  assert.deepEqual(result.missingInDeclaration, ['fresh']);
  assert.deepEqual(result.missingInRuntime, ['stale']);
});

test('flags unsupported star re-exports instead of silently claiming full parity', () => {
  const result = extractDeclarationExports('export * from \'./other\';');
  assert.deepEqual(result.unsupported, ["star export: * from './other'"]);
});

test('recognizes abstract classes, UMD namespace directives, and CommonJS export assignments', () => {
  const result = extractDeclarationExports(`
    export abstract class Base {}
    export as namespace Example;
    declare const value: unknown;
    export = value;
  `);
  assert.deepEqual(result.names, ['Base', 'default']);
  assert.deepEqual(result.unsupported, []);
});

test('collects every name from comma-separated variable declarations', () => {
  const result = extractDeclarationExports(`export declare const log: (...args: unknown[]) => void, info: typeof log, debug: typeof log;`);
  assert.deepEqual(result.names, ['debug', 'info', 'log']);
  assert.deepEqual(result.unsupported, []);
});
