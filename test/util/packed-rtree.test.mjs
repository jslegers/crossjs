import test from 'node:test';
import assert from 'node:assert/strict';
import { PackedRTree } from '../../src/util/packed-rtree.mjs';
import cjs from '../../src/util/packed-rtree.cjs';

test('PackedRTree validates input and capacity', () => {
  assert.throws(() => new PackedRTree({}), TypeError);
  assert.throws(() => new PackedRTree([], { maxEntries: 3 }), TypeError);
  assert.throws(() => new PackedRTree([{ bounds: [0, 0, 2, 1] }, { bounds: [2, 0, 1, 1] }]), TypeError);
});

test('PackedRTree builds an immutable Hilbert-packed hierarchy and searches it', () => {
  const entries = Array.from({ length: 200 }, (_, i) => ({ bounds: [i, i % 13, i + 1, i % 13 + 1], data: i }));
  const tree = new PackedRTree(entries, { maxEntries: 8 });
  assert.equal(tree.size, 200);
  assert.equal(tree.search([10, 0, 20, 13]).length, 12);
  assert.equal(tree.collides([199, 4, 200, 5]), true);
  assert.equal(tree.collides([500, 500, 501, 501]), false);
  assert.equal(tree.all().length, 200);
  assert.ok(Object.isFrozen(tree));
  assert.ok(Object.isFrozen(tree._root));
  assert.ok(Object.isFrozen(tree._root.children));
  assert.ok(tree.all().every(e => Object.isFrozen(e) && Object.isFrozen(e.bounds)));
});

test('PackedRTree handles empty, degenerate and boundary-touching boxes', () => {
  assert.deepEqual(new PackedRTree([]).all(), []);
  const tree = PackedRTree.from([
    { bounds: [0, 0, 0, 0], data: 'point' },
    { bounds: [1, 1, 2, 2], data: 'area' }
  ]);
  assert.deepEqual(tree.search([0, 0, 1, 1]).map(e => e.data).sort(), ['area', 'point']);
  assert.equal(typeof cjs.PackedRTree, 'function');
});
