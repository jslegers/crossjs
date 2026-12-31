// GENERATED from src/util/rtree.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {

/**
 * Dynamic two-dimensional R-tree for axis-aligned bounding boxes.
 * Bounds are [minX, minY, maxX, maxY]. Entries are immutable handles.
 * @publicApi
 * @class RTree
 * @module util.rtree
 */
class RTree {
  constructor(options) {
    options = options || {};
    this._maxEntries = options.maxEntries === undefined ? 9 : options.maxEntries;
    if (!Number.isInteger(this._maxEntries) || this._maxEntries < 4) {
      throw new TypeError('maxEntries must be an integer of at least 4');
    }
    this._minEntries = options.minEntries === undefined
      ? Math.max(2, Math.ceil(this._maxEntries * 0.4)) : options.minEntries;
    if (!Number.isInteger(this._minEntries) || this._minEntries < 2 ||
        this._minEntries > Math.ceil((this._maxEntries + 1) / 2)) {
      throw new TypeError('minEntries must be an integer between 2 and ceil((maxEntries + 1) / 2)');
    }
    this.clear();
  }
  get size() { return this._size; }
  clear() { this._root = makeNode([], true, 1); this._size = 0; return this; }
  insert(bounds, data) {
    const box = normalizeBounds(bounds);
    const entry = Object.freeze({ bounds: Object.freeze(box), data });
    const path = [];
    let node = this._root;
    while (!node.leaf) {
      path.push(node);
      node = chooseSubtree(node, box);
    }
    path.push(node);
    node.children.push(entry);
    extend(node, box);
    for (let i = path.length - 1; i >= 0; i--) {
      if (path[i].children.length > this._maxEntries) {
        const sibling = splitNode(path[i], this._minEntries);
        if (i === 0) {
          this._root = makeNode([path[i], sibling], false, path[i].height + 1);
          recalc(this._root);
        } else {
          path[i - 1].children.push(sibling);
          recalc(path[i - 1]);
        }
      } else if (i < path.length - 1) recalc(path[i]);
    }
    this._size++;
    return entry;
  }
  load(entries) {
    if (!Array.isArray(entries)) throw new TypeError('entries must be an array');
    for (const entry of entries) {
      if (!entry || typeof entry !== 'object') throw new TypeError('each entry must be an object');
      this.insert(entry.bounds, entry.data);
    }
    return this;
  }
  remove(entry) {
    if (!entry || !Array.isArray(entry.bounds)) return false;
    const path = [], found = findEntry(this._root, entry, path);
    if (!found) return false;
    const parent = path[path.length - 1];
    parent.children.splice(parent.children.indexOf(entry), 1);
    for (let i = path.length - 1; i >= 0; i--) {
      const n = path[i];
      if (!n.children.length && i > 0) {
        const p = path[i - 1];
        p.children.splice(p.children.indexOf(n), 1);
      } else recalc(n);
    }
    while (!this._root.leaf && this._root.children.length === 1) this._root = this._root.children[0];
    if (!this._root.children.length) this._root = makeNode([], true, 1);
    this._size--;
    return true;
  }
  search(bounds) {
    const area = normalizeBounds(bounds), result = [], stack = [this._root];
    while (stack.length) {
      const node = stack.pop();
      if (!node.bounds || !intersects(node.bounds, area)) continue;
      for (const child of node.children) {
        const box = node.leaf ? child.bounds : child.bounds;
        if (!intersects(box, area)) continue;
        if (node.leaf) result.push(child);
        else stack.push(child);
      }
    }
    return result;
  }
  collides(bounds) {
    const area = normalizeBounds(bounds), stack = [this._root];
    while (stack.length) {
      const node = stack.pop();
      if (!node.bounds || !intersects(node.bounds, area)) continue;
      for (const child of node.children) {
        if (!intersects(child.bounds, area)) continue;
        if (node.leaf) return true;
        stack.push(child);
      }
    }
    return false;
  }
  /** Return up to k entries ordered by point-to-bounds distance. */
  kNearest(x, y, k, maxDistance) {
    return kNearestEntries(this._root, x, y, k, maxDistance);
  }
  /** Return the entry whose bounding box is nearest to a point. */
  nearest(x, y, maxDistance) {
    return nearestEntry(this._root, x, y, maxDistance);
  }
  all() {
    const result = [], stack = [this._root];
    while (stack.length) {
      const node = stack.pop();
      if (node.leaf) result.push(...node.children);
      else stack.push(...node.children);
    }
    return result;
  }
}
function distanceToBoundsSquared(x, y, bounds) {
  const dx = x < bounds[0] ? bounds[0] - x : x > bounds[2] ? x - bounds[2] : 0;
  const dy = y < bounds[1] ? bounds[1] - y : y > bounds[3] ? y - bounds[3] : 0;
  return dx * dx + dy * dy;
}
function kNearestEntries(root, x, y, k, maxDistance) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) throw new TypeError('x and y must be finite numbers');
  if (!Number.isInteger(k) || k < 0) throw new TypeError('k must be a non-negative integer');
  if (maxDistance === undefined) maxDistance = Infinity;
  if (typeof maxDistance !== 'number' || maxDistance < 0 || Number.isNaN(maxDistance)) {
    throw new TypeError('maxDistance must be a non-negative number');
  }
  if (k === 0 || !root || !root.bounds) return [];
  const limit = maxDistance * maxDistance;
  const queue = [{ node: root, distance: distanceToBoundsSquared(x, y, root.bounds), order: 0 }];
  let sequence = 1;
  const candidates = [];
  while (queue.length) {
    queue.sort((a, b) => a.distance - b.distance || a.order - b.order);
    const current = queue.shift();
    const cutoff = candidates.length === k ? Math.min(limit, candidates[k - 1].distance) : limit;
    if (current.distance > cutoff) break;
    const node = current.node;
    if (node.leaf) {
      for (const entry of node.children) {
        const distance = distanceToBoundsSquared(x, y, entry.bounds);
        if (distance > limit) continue;
        candidates.push({ entry, distance, order: sequence++ });
        candidates.sort((a, b) => a.distance - b.distance || a.order - b.order);
        if (candidates.length > k) candidates.pop();
      }
    } else {
      for (const child of node.children) {
        const distance = distanceToBoundsSquared(x, y, child.bounds);
        const bound = candidates.length === k ? Math.min(limit, candidates[k - 1].distance) : limit;
        if (distance <= bound) queue.push({ node: child, distance, order: sequence++ });
      }
    }
  }
  return candidates.map(candidate => candidate.entry);
}
function nearestEntry(root, x, y, maxDistance) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) throw new TypeError('x and y must be finite numbers');
  if (maxDistance === undefined) maxDistance = Infinity;
  if (typeof maxDistance !== 'number' || maxDistance < 0 || Number.isNaN(maxDistance)) {
    throw new TypeError('maxDistance must be a non-negative number');
  }
  if (!root || !root.bounds) return null;
  const limit = maxDistance * maxDistance;
  const queue = [{ node: root, distance: distanceToBoundsSquared(x, y, root.bounds) }];
  let best = null, bestDistance = limit;
  while (queue.length) {
    let next = 0;
    for (let i = 1; i < queue.length; i++) if (queue[i].distance < queue[next].distance) next = i;
    const current = queue.splice(next, 1)[0];
    if (current.distance > bestDistance) break;
    const node = current.node;
    if (node.leaf) {
      for (const entry of node.children) {
        const distance = distanceToBoundsSquared(x, y, entry.bounds);
        if (distance < bestDistance || (best === null && distance === bestDistance)) { best = entry; bestDistance = distance; }
      }
    } else {
      for (const child of node.children) {
        const distance = distanceToBoundsSquared(x, y, child.bounds);
        if (distance <= bestDistance) queue.push({ node: child, distance });
      }
    }
  }
  return best;
}
function normalizeBounds(value) {
  if (!Array.isArray(value) || value.length !== 4 || !value.every(Number.isFinite) ||
      value[2] < value[0] || value[3] < value[1]) {
    throw new TypeError('bounds must be [minX, minY, maxX, maxY] with finite ordered coordinates');
  }
  return value.slice();
}
function intersects(a, b) { return a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1]; }
function area(b) { return (b[2] - b[0]) * (b[3] - b[1]); }
function enlarged(a, b) {
  return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
}
function enlargement(a, b) { return area(enlarged(a, b)) - area(a); }
function makeNode(children, leaf, height) {
  const node = { children, leaf, height, bounds: null };
  recalc(node); return node;
}
function recalc(node) {
  if (!node.children.length) { node.bounds = null; return; }
  let b = node.leaf ? node.children[0].bounds : node.children[0].bounds;
  b = b.slice();
  for (let i = 1; i < node.children.length; i++) b = enlarged(b, node.children[i].bounds);
  node.bounds = b;
}
function extend(node, box) { node.bounds = node.bounds ? enlarged(node.bounds, box) : box.slice(); }
function chooseSubtree(node, box) {
  let best = null, bestGrowth = Infinity, bestArea = Infinity;
  for (const child of node.children) {
    const growth = enlargement(child.bounds, box), a = area(child.bounds);
    if (growth < bestGrowth || (growth === bestGrowth && a < bestArea)) {
      best = child; bestGrowth = growth; bestArea = a;
    }
  }
  return best;
}
function splitNode(node, minEntries) {
  const children = node.children.slice(), seed = pickSeeds(children);
  const a = [children[seed[0]]], b = [children[seed[1]]];
  let boxA = a[0].bounds.slice(), boxB = b[0].bounds.slice();
  children.splice(Math.max(seed[0], seed[1]), 1);
  children.splice(Math.min(seed[0], seed[1]), 1);
  while (children.length) {
    if (a.length + children.length === minEntries) { a.push(...children); break; }
    if (b.length + children.length === minEntries) { b.push(...children); break; }
    let chosen = 0, greatest = -Infinity, diff = -Infinity;
    for (let i = 0; i < children.length; i++) {
      const da = enlargement(boxA, children[i].bounds), db = enlargement(boxB, children[i].bounds);
      if (Math.abs(da - db) > diff) { diff = Math.abs(da - db); greatest = da - db; chosen = i; }
    }
    const item = children.splice(chosen, 1)[0];
    if (greatest < 0 || (greatest === 0 && (area(boxA) < area(boxB) ||
        (area(boxA) === area(boxB) && a.length <= b.length)))) {
      a.push(item); boxA = enlarged(boxA, item.bounds);
    } else { b.push(item); boxB = enlarged(boxB, item.bounds); }
  }
  node.children = a; recalc(node);
  return makeNode(b, node.leaf, node.height);
}
function pickSeeds(items) {
  let best = [0, 1], waste = -Infinity;
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const wasteValue = area(enlarged(items[i].bounds, items[j].bounds)) -
      area(items[i].bounds) - area(items[j].bounds);
    if (wasteValue > waste) { waste = wasteValue; best = [i, j]; }
  }
  return best;
}
function findEntry(node, entry, path) {
  if (node.leaf) {
    if (node.children.includes(entry)) { path.push(node); return true; }
    return false;
  }
  if (!node.bounds || !intersects(node.bounds, entry.bounds)) return false;
  path.push(node);
  for (const child of node.children) {
    if (intersects(child.bounds, entry.bounds) && findEntry(child, entry, path)) return true;
  }
  path.pop(); return false;
}
module.exports = { RTree };
})(module, module.exports);

export default module.exports;
export const { RTree } = module.exports;
