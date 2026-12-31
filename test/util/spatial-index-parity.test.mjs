import test from 'node:test';
import assert from 'node:assert/strict';
import { Quadtree } from '../../src/util/quadtree.mjs';
import { RTree } from '../../src/util/rtree.mjs';
import { PackedRTree } from '../../src/util/packed-rtree.mjs';

function intersects(a, b) {
  return a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
}
function random(seed) {
  let state = seed >>> 0;
  return () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 0x100000000; };
}
function boxes(count, seed) {
  const rand = random(seed);
  return Array.from({ length: count }, (_, id) => {
    const x = rand() * 1000, y = rand() * 1000;
    const w = rand() * 40, h = rand() * 40;
    return { bounds: [x, y, x + w, y + h], data: id };
  });
}

test('RTree and PackedRTree agree with brute-force inclusive intersection queries', () => {
  const entries = boxes(600, 0x51a7);
  const dynamic = new RTree({ maxEntries: 6 }).load(entries);
  const packed = new PackedRTree(entries, { maxEntries: 8 });
  const rand = random(0x9e3779b9);
  for (let i = 0; i < 180; i++) {
    const x = rand() * 1000, y = rand() * 1000;
    const q = [x, y, x + rand() * 80, y + rand() * 80];
    const expected = entries.filter(e => intersects(e.bounds, q)).map(e => e.data).sort((a,b)=>a-b);
    assert.deepEqual(dynamic.search(q).map(e => e.data).sort((a,b)=>a-b), expected);
    assert.deepEqual(packed.search(q).map(e => e.data).sort((a,b)=>a-b), expected);
    assert.equal(dynamic.collides(q), expected.length > 0);
    assert.equal(packed.collides(q), expected.length > 0);
  }
});

test('RTree removal stays consistent with brute-force results after splits', () => {
  const entries = boxes(250, 0x1234);
  const tree = new RTree({ maxEntries: 4 }).load(entries);
  const removed = new Set();
  for (let i = 0; i < entries.length; i += 3) {
    assert.equal(tree.remove(tree.all().find(e => e.data === i)), true);
    removed.add(i);
  }
  for (let i = 0; i < 80; i++) {
    const x = i * 11, q = [x, 0, x + 120, 1000];
    const expected = entries.filter(e => !removed.has(e.data) && intersects(e.bounds, q)).map(e => e.data).sort((a,b)=>a-b);
    assert.deepEqual(tree.search(q).map(e => e.data).sort((a,b)=>a-b), expected);
  }
  assert.equal(tree.size, entries.length - removed.size);
});

test('Quadtree point queries agree with a brute-force inclusive filter', () => {
  const rand = random(0xc0ffee);
  const points = Array.from({ length: 500 }, (_, id) => ({ x: rand() * 100, y: rand() * 100, data: id }));
  const tree = new Quadtree([0, 0, 100, 100], { capacity: 3, maxDepth: 12 });
  const handles = points.map(p => tree.add(p.x, p.y, p.data));
  for (let i = 0; i < 100; i++) {
    const x = rand() * 100, y = rand() * 100, q = [x, y, Math.min(100, x + rand() * 20), Math.min(100, y + rand() * 20)];
    const expected = points.filter(p => p.x >= q[0] && p.x <= q[2] && p.y >= q[1] && p.y <= q[3]).map(p => p.data).sort((a,b)=>a-b);
    assert.deepEqual(tree.query(q).map(p => p.data).sort((a,b)=>a-b), expected);
  }
  for (let i = 0; i < handles.length; i += 2) tree.remove(handles[i]);
  assert.equal(tree.size, 250);
  assert.equal(tree.query([0, 0, 100, 100]).length, 250);
});
