import test from 'node:test';
import assert from 'node:assert/strict';
import { Quadtree } from '../../src/util/quadtree.mjs';
import cjs from '../../src/util/quadtree.cjs';

function registerQuadtreeSuite(label, Quadtree) {
test(label + ': Quadtree validates bounds, capacity and point coordinates', () => {
  assert.throws(() => new Quadtree([0, 0, 0, 1]), TypeError);
  assert.throws(() => new Quadtree([0, 0, 1, 1], { capacity: 0 }), TypeError);
  const tree = new Quadtree([0, 0, 10, 10]);
  assert.throws(() => tree.add(NaN, 1), TypeError);
  assert.throws(() => tree.add(11, 1), RangeError);
});

test(label + ': Quadtree supports insertion, bounded queries and duplicate coordinates', () => {
  const tree = new Quadtree([0, 0, 10, 10], { capacity: 1 });
  const a = tree.add(1, 1, 'a'), b = tree.add(9, 9, 'b'), c = tree.add(1, 1, 'c');
  assert.equal(tree.size, 3);
  assert.deepEqual(tree.query([0, 0, 2, 2]).map(p => p.data), ['a', 'c']);
  assert.deepEqual(tree.query([8, 8, 10, 10]).map(p => p.data), ['b']);
  assert.equal(tree.remove(c), true);
  assert.equal(tree.remove(c), false);
  assert.equal(tree.size, 2);
  assert.equal(tree.remove(a), true);
  assert.equal(tree.remove(b), true);
  assert.equal(tree.size, 0);
});

test(label + ': Quadtree finds nearest points with an optional radius', () => {
  const tree = new Quadtree([-10, -10, 10, 10], { capacity: 1 });
  const near = tree.add(2, 1, 'near');
  tree.add(-8, -8, 'far');
  assert.equal(tree.find(0, 0), near);
  assert.equal(tree.find(0, 0, 1), null);
  const exact = new Quadtree([-1, -1, 1, 1]);
  const origin = exact.add(0, 0, 'origin');
  assert.equal(exact.find(0, 0, 0), origin);
  assert.equal(tree.find(0, 0, 3), near);
});

test(label + ': Quadtree traversal, clear and CJS/ESM parity', () => {
  const tree = new Quadtree([0, 0, 4, 4], { capacity: 1 });
  tree.add(1, 1, 1); tree.add(3, 3, 2);
  const nodes = [];
  tree.forEach(n => nodes.push(n));
  assert.ok(nodes.length > 1);
  assert.equal(nodes[0].leaf, false);
  tree.clear();
  assert.equal(tree.size, 0);
  assert.equal(typeof cjs.Quadtree, 'function');
  const cjsTree = new cjs.Quadtree([0, 0, 2, 2]);
  assert.equal(cjsTree.add(1, 1, 'cjs').data, 'cjs');
});

test(label + ': Quadtree collapses only when a leaf fits its configured capacity', () => {
  const tree = new Quadtree([0, 0, 16, 16], { capacity: 1, maxDepth: 8 });
  const a = tree.add(1, 1, 'a');
  const b = tree.add(15, 15, 'b');
  tree.remove(b);
  const leaves = [];
  tree.forEach(n => { if (n.leaf) leaves.push(n); });
  assert.ok(leaves.every(n => n.points.length <= 1));
  assert.equal(tree.remove(a), true);
  assert.equal(tree.size, 0);
});

}

registerQuadtreeSuite('ESM', Quadtree);
registerQuadtreeSuite('CJS', cjs.Quadtree);
