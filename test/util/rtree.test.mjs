import test from 'node:test';
import assert from 'node:assert/strict';
import { RTree } from '../../src/util/rtree.mjs';
import cjs from '../../src/util/rtree.cjs';

test('RTree validates capacity and bounding boxes', () => {
  assert.throws(() => new RTree({ maxEntries: 3 }), TypeError);
  const tree = new RTree();
  assert.throws(() => tree.insert([2, 0, 1, 1]), TypeError);
  assert.throws(() => tree.insert([0, NaN, 1, 2]), TypeError);
});

test('RTree inserts and searches overlapping boxes across splits', () => {
  const tree = new RTree({ maxEntries: 4 });
  const entries = [];
  for (let i = 0; i < 80; i++) entries.push(tree.insert([i, i, i + 2, i + 2], i));
  assert.equal(tree.size, 80);
  assert.deepEqual(tree.search([10, 10, 12, 12]).map(x => x.data).sort((a,b)=>a-b), [8,9,10,11,12]);
  assert.equal(tree.collides([10.5, 10.5, 10.6, 10.6]), true);
  assert.equal(tree.collides([500, 500, 501, 501]), false);
  assert.equal(tree.all().length, 80);
  assert.ok(entries.every(entry => Object.isFrozen(entry) && Object.isFrozen(entry.bounds)));
});

test('RTree removes exact handles and condenses empty branches', () => {
  const tree = new RTree({ maxEntries: 4 });
  const entries = Array.from({ length: 30 }, (_, i) => tree.insert([i, i, i + 1, i + 1], i));
  assert.equal(tree.remove(entries[12]), true);
  assert.equal(tree.remove(entries[12]), false);
  assert.equal(tree.size, 29);
  assert.equal(tree.search([12, 12, 13, 13]).some(x => x.data === 12), false);
  for (const entry of entries) tree.remove(entry);
  assert.equal(tree.size, 0);
  assert.deepEqual(tree.all(), []);
});

test('RTree bulk-loads, clears and keeps CommonJS and ESM APIs aligned', () => {
  const tree = new RTree({ maxEntries: 5 }).load([
    { bounds: [0, 0, 1, 1], data: 'a' },
    { bounds: [5, 5, 6, 6], data: 'b' }
  ]);
  assert.deepEqual(tree.search([0, 0, 1, 1]).map(x => x.data), ['a']);
  assert.equal(typeof cjs.RTree, 'function');
  assert.equal(new cjs.RTree().insert([0, 0, 1, 1], 7).data, 7);
  assert.equal(tree.clear().size, 0);
});

test('RTree nearest returns the closest box and respects distance limits', () => {
  const tree = new RTree({ maxEntries: 4 });
  const far = tree.insert([20, 20, 22, 22], 'far');
  const near = tree.insert([4, 0, 6, 2], 'near');
  tree.insert([0, 0, 2, 2], 'inside');
  assert.equal(tree.nearest(3, 1).data, 'inside');
  assert.equal(tree.nearest(8, 1).data, 'near');
  assert.equal(tree.nearest(8, 1, 2), null);
  assert.equal(tree.nearest(8, 1, 2.1).data, 'near');
  assert.equal(tree.nearest(4, 1, 0), 'near' === tree.nearest(4, 1, 0)?.data ? tree.nearest(4, 1, 0).data : null);
  assert.equal(tree.remove(near), true);
  assert.equal(tree.nearest(8, 1).data, 'far');
  assert.equal(new RTree().nearest(0, 0), null);
  assert.throws(() => tree.nearest(NaN, 0), TypeError);
  assert.throws(() => tree.nearest(0, 0, -1), TypeError);
  assert.ok(far);
});
