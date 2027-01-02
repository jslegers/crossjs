import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as Shared from '../../src/shared/collections.mjs';
import * as Legacy from '../../src/util/collections.mjs';

const require = createRequire(import.meta.url);
const sharedCjs = require('../../src/shared/collections.cjs');
const legacyCjs = require('../../src/util/collections.cjs');

test('shared collections are the implementation behind the legacy utility facade', () => {
  assert.equal(Legacy.default, Shared.default);
  for (const name of ['ArrayList', 'HashMap', 'HashSet', 'Stack', 'TreeMap', 'TreeSet']) {
    assert.equal(Legacy[name], Shared[name]);
    assert.equal(legacyCjs[name], sharedCjs[name]);
  }
});

test('shared collection module has no host-specific initialization requirement', () => {
  const list = new Shared.ArrayList([1, 2]);
  assert.deepEqual([...list], [1, 2]);
  const map = new Shared.TreeMap();
  map.set(2, 'two').set(1, 'one');
  assert.deepEqual([...map.keys()], [1, 2]);
});

test('shared collection source is layerless and keeps comparator helpers private', () => {
  const source = readFileSync(new URL('../../src/shared/collections.cjs', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /\\brequire\\s*\\(|^\\s*import\\s/m);
  assert.deepEqual(Object.keys(sharedCjs).sort(), [
    'ArrayList', 'HashMap', 'HashSet', 'Stack', 'TreeMap', 'TreeSet'
  ]);
  assert.equal(Object.hasOwn(sharedCjs, 'defaultCompare'), false);
  assert.equal(Object.hasOwn(sharedCjs, 'lowerBound'), false);
});
