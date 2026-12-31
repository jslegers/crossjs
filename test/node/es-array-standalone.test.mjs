import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as at from '../../src/es/array-at.mjs';
import * as classic from '../../src/es/array-classic.mjs';
import * as reversed from '../../src/es/array-to-reversed.mjs';
import * as sorted from '../../src/es/array-to-sorted.mjs';
import * as spliced from '../../src/es/array-to-spliced.mjs';
import * as withValue from '../../src/es/array-with.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const features = [
  ['array-at', at],
  ['array-classic', classic],
  ['array-to-reversed', reversed],
  ['array-to-sorted', sorted],
  ['array-to-spliced', spliced],
  ['array-with', withValue]
];

test('standalone Array feature shims do not import the general array utility', () => {
  for (const [name] of features) {
    const cjs = fs.readFileSync(path.join(root, 'src/es', name + '.cjs'), 'utf8');
    const esm = fs.readFileSync(path.join(root, 'src/es', name + '.mjs'), 'utf8');
    assert.doesNotMatch(cjs, /require\(['"]\.\.\/util\/array\.cjs['"]\)/, name + ' CJS');
    assert.doesNotMatch(esm, /from ['"]\.\.\/util\/array\.mjs['"]/, name + ' ESM');
  }
});

test('Array feature helper implementations preserve generic receiver semantics', () => {
  assert.equal(at.at.call({ 0: 'a', 1: 'b', length: 2 }, -1), 'b');
  assert.equal(at.at.call('crossjs', -1), 's');
  assert.throws(() => at.at.call([1], 1n), TypeError);
  assert.deepEqual(reversed.toReversed({ 0: 'a', 2: 'c', length: 3 }), ['c', undefined, 'a']);
  assert.throws(() => reversed.toReversed({ length: 1n }), TypeError);
  assert.deepEqual(sorted.toSorted([3, , 1]), [1, 3, undefined]);
  assert.throws(() => sorted.toSorted({ length: 1n }), TypeError);
  assert.deepEqual(spliced.toSpliced([1, 2, 3], 1, 1, 'x', 'y'), [1, 'x', 'y', 3]);
  assert.deepEqual(spliced.toSpliced([1, 2, 3], 1), [1]);
  assert.deepEqual(withValue.withIndex([1, 2, 3], -1, 9), [1, 2, 9]);
  assert.throws(() => withValue.withIndex([1], 1, 9), RangeError);
  assert.throws(() => withValue.withIndex([1], 1n, 9), TypeError);
});

test('classic Array methods preserve sparse-array and callback semantics', () => {
  const sparse = [, 2, , 4];
  assert.deepEqual(classic.methods.map.call(sparse, value => value * 2), [, 4, , 8]);
  assert.equal(classic.methods.find.call(sparse, value => value === undefined), undefined);
  assert.equal(classic.methods.findIndex.call(sparse, value => value === 4), 3);
  assert.equal(classic.methods.reduce.call(sparse, (sum, value) => sum + value, 0), 6);
  assert.equal(classic.methods.indexOf.call(sparse, 4), 3);
  assert.deepEqual(classic.from(new Set([1, 2, 3]), value => value * 2), [2, 4, 6]);
  assert.deepEqual(classic.of(1, 2, 3), [1, 2, 3]);
});

test('Array installers patch only the supplied realm and can be cleanly undone where supported', () => {
  function RealmArray() {}
  RealmArray.prototype = {};
  const realm = { Array: RealmArray };
  const hostArrayMethods = ['at', 'map', 'toReversed', 'toSorted', 'toSpliced', 'with'].map(key => Array.prototype[key]);
  for (const [name, feature] of features) {
    feature.install(realm);
    assert.equal(typeof RealmArray.prototype[name === 'array-at' ? 'at' : name === 'array-to-reversed' ? 'toReversed' : name === 'array-to-sorted' ? 'toSorted' : name === 'array-to-spliced' ? 'toSpliced' : name === 'array-with' ? 'with' : 'map'], 'function', name);
    const methodName = name === 'array-at' ? 'at' : name === 'array-classic' ? 'map' : name === 'array-to-reversed' ? 'toReversed' : name === 'array-to-sorted' ? 'toSorted' : name === 'array-to-spliced' ? 'toSpliced' : 'with';
    if (name !== 'array-classic') {
      const method = RealmArray.prototype[methodName];
      const expectedLength = { at: 1, toReversed: 0, toSorted: 1, toSpliced: 2, with: 2 }[methodName];
      assert.equal(method.name, methodName);
      assert.equal(method.length, expectedLength);
      assert.throws(() => Reflect.construct(method, []), TypeError);
    }
    if (feature.uninstall) feature.uninstall(realm);
  }
  assert.deepEqual(['at', 'map', 'toReversed', 'toSorted', 'toSpliced', 'with'].map(key => Array.prototype[key]), hostArrayMethods, 'host realm remains untouched');
});
