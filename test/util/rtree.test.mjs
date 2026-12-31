import test from 'node:test';
import assert from 'node:assert/strict';
import { RTree } from '../../src/util/rtree.mjs';
import cjs from '../../src/util/rtree.cjs';

function registerRTreeSuite(label, RTree) {
test(label + ': RTree validates capacity and bounding boxes', () => {
  assert.throws(() => new RTree({ maxEntries: 3 }), TypeError);
  const tree = new RTree();
  assert.throws(() => tree.insert([2, 0, 1, 1]), TypeError);
  assert.throws(() => tree.insert([0, NaN, 1, 2]), TypeError);
});

test(label + ': RTree inserts and searches overlapping boxes across splits', () => {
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

test(label + ': RTree removes exact handles and condenses empty branches', () => {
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

test(label + ': RTree bulk-loads, clears and keeps CommonJS and ESM APIs aligned', () => {
  const tree = new RTree({ maxEntries: 5 }).load([
    { bounds: [0, 0, 1, 1], data: 'a' },
    { bounds: [5, 5, 6, 6], data: 'b' }
  ]);
  assert.deepEqual(tree.search([0, 0, 1, 1]).map(x => x.data), ['a']);
  assert.equal(typeof cjs.RTree, 'function');
  assert.equal(new cjs.RTree().insert([0, 0, 1, 1], 7).data, 7);
  assert.equal(tree.clear().size, 0);
});

test(label + ': RTree nearest returns the closest box and respects distance limits', () => {
  const tree = new RTree({ maxEntries: 4 });
  const far = tree.insert([20, 20, 22, 22], 'far');
  const near = tree.insert([4, 0, 6, 2], 'near');
  tree.insert([0, 0, 2, 2], 'inside');
  assert.equal(tree.nearest(2.5, 1).data, 'inside');
  assert.equal(tree.nearest(8, 1).data, 'near');
  assert.equal(tree.nearest(8, 1, 1.9), null);
  assert.equal(tree.nearest(8, 1, 2).data, 'near');
  assert.equal(tree.nearest(4, 1, 0).data, 'near');
  assert.equal(tree.remove(near), true);
  assert.equal(tree.nearest(8, 1).data, 'inside');
  assert.equal(new RTree().nearest(0, 0), null);
  assert.throws(() => tree.nearest(NaN, 0), TypeError);
  assert.throws(() => tree.nearest(0, 0, -1), TypeError);
  assert.ok(far);
});

test(label + ': RTree kNearest orders entries by distance and matches brute force', () => {
  const tree = new RTree({ maxEntries: 4 });
  const boxes = [];
  for (let i = 0; i < 60; i++) {
    const x = (i * 17) % 97, y = (i * 29) % 89;
    const bounds = [x, y, x + (i % 3), y + (i % 5)];
    boxes.push(tree.insert(bounds, i));
  }
  const point = [43.25, 37.5];
  const distance = entry => {
    const b = entry.bounds;
    const dx = point[0] < b[0] ? b[0] - point[0] : point[0] > b[2] ? point[0] - b[2] : 0;
    const dy = point[1] < b[1] ? b[1] - point[1] : point[1] > b[3] ? point[1] - b[3] : 0;
    return dx * dx + dy * dy;
  };
  const expectedDistances = boxes.map(distance).sort((a, b) => a - b).slice(0, 7);
  assert.deepEqual(tree.kNearest(...point, 7).map(distance), expectedDistances);
  assert.deepEqual(tree.kNearest(...point, 0), []);
  assert.equal(tree.kNearest(...point, 100).length, boxes.length);
  assert.equal(tree.kNearest(...point, 5, 0).every(entry => distance(entry) === 0), true);
  assert.equal(tree.kNearest(...point, 5, 0).length, boxes.filter(entry => distance(entry) === 0).length);
  assert.throws(() => tree.kNearest(...point, -1), TypeError);
  assert.throws(() => tree.kNearest(...point, 1.5), TypeError);
  assert.throws(() => tree.kNearest(...point, 2, -1), TypeError);
});

}

registerRTreeSuite('ESM', RTree);
registerRTreeSuite('CJS', cjs.RTree);
