import { performance } from 'node:perf_hooks';
import { Quadtree } from '../../src/util/quadtree.mjs';
import { RTree } from '../../src/util/rtree.mjs';
import { PackedRTree } from '../../src/util/packed-rtree.mjs';

const count = Number(process.env.SPATIAL_BENCH_SIZE || 20000);
const queryCount = Number(process.env.SPATIAL_BENCH_QUERIES || 2000);
let state = 0x5eed1234;
function random() { state = (state * 1664525 + 1013904223) >>> 0; return state / 0x100000000; }
const points = Array.from({ length: count }, (_, id) => ({ x: random() * 10000, y: random() * 10000, id }));
const boxes = points.map(p => ({ bounds: [p.x, p.y, p.x + 10 + random() * 30, p.y + 10 + random() * 30], data: p.id }));
const queries = Array.from({ length: queryCount }, () => {
  const x = random() * 10000, y = random() * 10000;
  return [x, y, x + 250, y + 250];
});
function measure(label, fn) {
  const start = performance.now();
  const result = fn();
  return { label, milliseconds: Number((performance.now() - start).toFixed(2)), result };
}
const results = [];
let quadtree, rtree, packed;
results.push(measure('Quadtree build', () => {
  quadtree = new Quadtree([0, 0, 10000, 10000], { capacity: 8 });
  for (const p of points) quadtree.add(p.x, p.y, p.id);
  return quadtree.size;
}));
results.push(measure('RTree build', () => {
  rtree = new RTree({ maxEntries: 9 }).load(boxes);
  return rtree.size;
}));
results.push(measure('PackedRTree build', () => {
  packed = new PackedRTree(boxes, { maxEntries: 16 });
  return packed.size;
}));
results.push(measure('Quadtree queries', () => queries.reduce((n, q) => n + quadtree.query(q).length, 0)));
results.push(measure('RTree queries', () => queries.reduce((n, q) => n + rtree.search(q).length, 0)));
results.push(measure('PackedRTree queries', () => queries.reduce((n, q) => n + packed.search(q).length, 0)));
results.push(measure('RTree k-nearest queries (k=5)', () => queries.reduce((n, q) => n + rtree.kNearest(q[0], q[1], 5).length, 0)));
results.push(measure('PackedRTree k-nearest queries (k=5)', () => queries.reduce((n, q) => n + packed.kNearest(q[0], q[1], 5).length, 0)));
console.log(JSON.stringify({ node: process.version, entries: count, queries: queryCount, results }, null, 2));
