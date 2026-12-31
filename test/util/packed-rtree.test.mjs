import test from 'node:test';
import assert from 'node:assert/strict';
import { PackedRTree } from '../../src/util/packed-rtree.mjs';
import cjs from '../../src/util/packed-rtree.cjs';

function registerPackedRTreeSuite(label, PackedRTree) {
test(label + ': PackedRTree validates input and capacity', () => {
  assert.throws(() => new PackedRTree({}), TypeError);
  assert.throws(() => new PackedRTree([], { maxEntries: 3 }), TypeError);
  assert.throws(() => new PackedRTree([{ bounds: [0, 0, 2, 1] }, { bounds: [2, 0, 1, 1] }]), TypeError);
});

test(label + ': PackedRTree builds an immutable Hilbert-packed hierarchy and searches it', () => {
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

test(label + ': PackedRTree handles empty, degenerate and boundary-touching boxes', () => {
  assert.deepEqual(new PackedRTree([]).all(), []);
  const tree = PackedRTree.from([
    { bounds: [0, 0, 0, 0], data: 'point' },
    { bounds: [1, 1, 2, 2], data: 'area' }
  ]);
  assert.deepEqual(tree.search([0, 0, 1, 1]).map(e => e.data).sort(), ['area', 'point']);
  assert.equal(typeof cjs.PackedRTree, 'function');
});

test(label + ': PackedRTree nearest returns closest bounding box and applies max distance', () => {
  const tree = new PackedRTree([
    { bounds: [20, 20, 22, 22], data: 'far' },
    { bounds: [4, 0, 6, 2], data: 'near' },
    { bounds: [0, 0, 2, 2], data: 'inside' }
  ], { maxEntries: 4 });
  assert.equal(tree.nearest(2.5, 1).data, 'inside');
  assert.equal(tree.nearest(8, 1).data, 'near');
  assert.equal(tree.nearest(8, 1, 1.9), null);
  assert.equal(tree.nearest(8, 1, 2).data, 'near');
  assert.equal(tree.nearest(4, 1, 0).data, 'near');
  assert.equal(new PackedRTree([]).nearest(0, 0), null);
  assert.throws(() => tree.nearest(Infinity, 0), TypeError);
  assert.throws(() => tree.nearest(0, 0, -1), TypeError);
});

test(label + ': PackedRTree kNearest orders entries by distance and matches brute force', () => {
  const entries = Array.from({ length: 60 }, (_, i) => {
    const x = (i * 17) % 97, y = (i * 29) % 89;
    return { bounds: [x, y, x + (i % 3), y + (i % 5)], data: i };
  });
  const tree = new PackedRTree(entries, { maxEntries: 4 });
  const point = [43.25, 37.5];
  const distance = entry => {
    const b = entry.bounds;
    const dx = point[0] < b[0] ? b[0] - point[0] : point[0] > b[2] ? point[0] - b[2] : 0;
    const dy = point[1] < b[1] ? b[1] - point[1] : point[1] > b[3] ? point[1] - b[3] : 0;
    return dx * dx + dy * dy;
  };
  const expectedDistances = tree.all().map(distance).sort((a, b) => a - b).slice(0, 7);
  assert.deepEqual(tree.kNearest(...point, 7).map(distance), expectedDistances);
  assert.deepEqual(tree.kNearest(...point, 0), []);
  assert.equal(tree.kNearest(...point, 100).length, entries.length);
  assert.equal(tree.kNearest(...point, 5, 0).every(entry => distance(entry) === 0), true);
  assert.throws(() => tree.kNearest(...point, -1), TypeError);
  assert.throws(() => tree.kNearest(...point, 1.5), TypeError);
  assert.throws(() => tree.kNearest(...point, 2, -1), TypeError);
});

}

registerPackedRTreeSuite('ESM', PackedRTree);
registerPackedRTreeSuite('CJS', cjs.PackedRTree);
