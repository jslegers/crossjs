// GENERATED from src/util/quadtree.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {

/**
 * A bounded two-dimensional point quadtree.
 * Coordinates are finite numbers; bounds are [minX, minY, maxX, maxY].
 * @publicApi
 * @class Quadtree
 * @module util.quadtree
 */
class Quadtree {
  constructor(bounds, options) {
    options = options || {};
    this._bounds = normalizeBounds(bounds);
    this._capacity = options.capacity === undefined ? 8 : options.capacity;
    this._maxDepth = options.maxDepth === undefined ? 20 : options.maxDepth;
    if (!Number.isInteger(this._capacity) || this._capacity < 1) throw new TypeError('capacity must be a positive integer');
    if (!Number.isInteger(this._maxDepth) || this._maxDepth < 0) throw new TypeError('maxDepth must be a non-negative integer');
    this._root = node(this._bounds, 0);
    this._size = 0;
  }
  get size() { return this._size; }
  get bounds() { return this._bounds.slice(); }
  clear() { this._root = node(this._bounds, 0); this._size = 0; return this; }
  add(x, y, data) {
    validatePoint(x, y);
    if (!contains(this._bounds, x, y)) throw new RangeError('point lies outside quadtree bounds');
    const point = Object.freeze({ x, y, data });
    insert(this._root, point, this._capacity, this._maxDepth);
    this._size++;
    return point;
  }
  insert(x, y, data) { return this.add(x, y, data); }
  remove(point) {
    if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return false;
    const removed = removePoint(this._root, point);
    if (removed) this._size--;
    return removed;
  }
  query(bounds) {
    const area = normalizeBounds(bounds), result = [];
    queryNode(this._root, area, result);
    return result;
  }
  find(x, y, radius) {
    validatePoint(x, y);
    radius = radius === undefined ? Infinity : radius;
    if (!(radius >= 0) || Number.isNaN(radius)) throw new TypeError('radius must be a non-negative number');
    const best = { point: null, distance2: radius * radius };
    findNearest(this._root, x, y, best);
    return best.point;
  }
  forEach(callback) {
    if (typeof callback !== 'function') throw new TypeError('callback must be a function');
    visitNode(this._root, callback);
    return this;
  }
}
function normalizeBounds(value) {
  if (!Array.isArray(value) || value.length !== 4 || !value.every(Number.isFinite) || value[2] <= value[0] || value[3] <= value[1]) {
    throw new TypeError('bounds must be [minX, minY, maxX, maxY] with positive area');
  }
  return value.slice();
}
function validatePoint(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) throw new TypeError('point coordinates must be finite numbers');
}
function contains(b, x, y) { return x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]; }
function intersects(a, b) { return a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1]; }
function node(bounds, depth) { return { bounds, depth, points: [], children: null }; }
function childIndex(b, x, y) {
  const mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2;
  return (x >= mx ? 1 : 0) + (y >= my ? 2 : 0);
}
function split(n) {
  const b = n.bounds, mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2;
  n.children = [
    node([b[0], b[1], mx, my], n.depth + 1),
    node([mx, b[1], b[2], my], n.depth + 1),
    node([b[0], my, mx, b[3]], n.depth + 1),
    node([mx, my, b[2], b[3]], n.depth + 1)
  ];
  const old = n.points; n.points = [];
  for (const p of old) insert(n.children[childIndex(b, p.x, p.y)], p, Infinity, Infinity);
}
function insert(n, p, capacity, maxDepth) {
  if (n.children) return insert(n.children[childIndex(n.bounds, p.x, p.y)], p, capacity, maxDepth);
  n.points.push(p);
  if (n.points.length > capacity && n.depth < maxDepth) split(n);
}
function removePoint(n, p) {
  if (!contains(n.bounds, p.x, p.y)) return false;
  if (n.children) {
    const removed = removePoint(n.children[childIndex(n.bounds, p.x, p.y)], p);
    if (removed && n.children.every(c => !c.children)) {
      const total = n.children.reduce((sum, c) => sum + c.points.length, 0);
      if (total <= 8) { n.points = n.children.flatMap(c => c.points); n.children = null; }
    }
    return removed;
  }
  const i = n.points.indexOf(p);
  if (i < 0) return false;
  n.points.splice(i, 1); return true;
}
function queryNode(n, area, result) {
  if (!intersects(n.bounds, area)) return;
  for (const p of n.points) if (contains(area, p.x, p.y)) result.push(p);
  if (n.children) for (const c of n.children) queryNode(c, area, result);
}
function boxDistance2(b, x, y) {
  const dx = x < b[0] ? b[0] - x : x > b[2] ? x - b[2] : 0;
  const dy = y < b[1] ? b[1] - y : y > b[3] ? y - b[3] : 0;
  return dx * dx + dy * dy;
}
function findNearest(n, x, y, best) {
  if (boxDistance2(n.bounds, x, y) > best.distance2) return;
  for (const p of n.points) {
    const dx = p.x - x, dy = p.y - y, d = dx * dx + dy * dy;
    if (d <= best.distance2 && (d < best.distance2 || best.point === null)) { best.distance2 = d; best.point = p; }
  }
  if (n.children) {
    const ordered = n.children.slice().sort((a, b) => boxDistance2(a.bounds, x, y) - boxDistance2(b.bounds, x, y));
    for (const c of ordered) findNearest(c, x, y, best);
  }
}
function visitNode(n, callback) {
  callback({ bounds: n.bounds.slice(), depth: n.depth, points: n.points.slice(), leaf: !n.children });
  if (n.children) for (const c of n.children) visitNode(c, callback);
}
module.exports = { Quadtree };
})(module, module.exports);

export default module.exports;
export const { Quadtree } = module.exports;
