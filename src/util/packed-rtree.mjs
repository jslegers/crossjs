// GENERATED from src/util/packed-rtree.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {

/**
 * Immutable Hilbert-packed R-tree for static two-dimensional bounding boxes.
 * Bounds use [minX, minY, maxX, maxY].
 * @publicApi
 * @class PackedRTree
 * @module util.packed-rtree
 */
class PackedRTree {
  constructor(entries, options) {
    options = options || {};
    this._maxEntries = options.maxEntries === undefined ? 16 : options.maxEntries;
    if (!Number.isInteger(this._maxEntries) || this._maxEntries < 4) {
      throw new TypeError('maxEntries must be an integer of at least 4');
    }
    if (!Array.isArray(entries)) throw new TypeError('entries must be an array');
    const normalized = entries.map((entry, index) => {
      if (!entry || typeof entry !== 'object') throw new TypeError('each entry must be an object');
      const handle = Object.freeze({ bounds: Object.freeze(normalizeBounds(entry.bounds)), data: entry.data });
      return { bounds: handle.bounds, entry: handle, index };
    });
    this._size = normalized.length;
    this._root = freezeNode(buildTree(normalized, this._maxEntries));
    Object.freeze(this);
  }
  static from(entries, options) { return new PackedRTree(entries, options); }
  get size() { return this._size; }
  search(bounds) {
    const area = normalizeBounds(bounds), result = [];
    if (!this._root || !intersects(this._root.bounds, area)) return result;
    const stack = [this._root];
    while (stack.length) {
      const node = stack.pop();
      if (!intersects(node.bounds, area)) continue;
      if (node.leaf) {
        for (const entry of node.children) if (intersects(entry.bounds, area)) result.push(entry);
      } else {
        for (const child of node.children) if (intersects(child.bounds, area)) stack.push(child);
      }
    }
    return result;
  }
  collides(bounds) {
    const area = normalizeBounds(bounds);
    if (!this._root || !intersects(this._root.bounds, area)) return false;
    const stack = [this._root];
    while (stack.length) {
      const node = stack.pop();
      if (!intersects(node.bounds, area)) continue;
      if (node.leaf) {
        if (node.children.some(entry => intersects(entry.bounds, area))) return true;
      } else stack.push(...node.children);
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
    if (!this._root) return [];
    const result = [], stack = [this._root];
    while (stack.length) {
      const node = stack.pop();
      if (node.leaf) result.push(...node.children);
      else stack.push(...node.children);
    }
    return result;
  }
}
function freezeNode(node) {
  if (!node) return null;
  if (!node.leaf) for (const child of node.children) freezeNode(child);
  Object.freeze(node.bounds);
  Object.freeze(node.children);
  return Object.freeze(node);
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
  if (!root) return null;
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
function union(a, b) {
  return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
}
function boundsOf(children) {
  let b = children[0].bounds.slice();
  for (let i = 1; i < children.length; i++) b = union(b, children[i].bounds);
  return b;
}
function hilbert(x, y) {
  let index = 0;
  for (let s = 1 << 15; s > 0; s >>= 1) {
    const rx = (x & s) ? 1 : 0, ry = (y & s) ? 1 : 0;
    index += s * s * ((3 * rx) ^ ry);
    if (ry === 0) {
      if (rx === 1) { x = 65535 - x; y = 65535 - y; }
      const t = x; x = y; y = t;
    }
  }
  return index;
}
function buildTree(entries, maxEntries) {
  if (!entries.length) return null;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const e of entries) {
    const b = e.bounds;
    minX = Math.min(minX, (b[0] + b[2]) / 2); minY = Math.min(minY, (b[1] + b[3]) / 2);
    maxX = Math.max(maxX, (b[0] + b[2]) / 2); maxY = Math.max(maxY, (b[1] + b[3]) / 2);
  }
  const spanX = maxX - minX || 1, spanY = maxY - minY || 1;
  for (const e of entries) {
    const b = e.bounds;
    const x = Math.max(0, Math.min(65535, Math.floor((((b[0] + b[2]) / 2 - minX) / spanX) * 65535)));
    const y = Math.max(0, Math.min(65535, Math.floor((((b[1] + b[3]) / 2 - minY) / spanY) * 65535)));
    e.key = hilbert(x, y);
  }
  entries.sort((a, b) => a.key - b.key || a.index - b.index);
  let level = [];
  for (let i = 0; i < entries.length; i += maxEntries) {
    const children = entries.slice(i, i + maxEntries).map(item => item.entry);
    level.push({ leaf: true, children, bounds: boundsOf(children) });
  }
  while (level.length > 1) {
    const next = [];
    for (let i = 0; i < level.length; i += maxEntries) {
      const children = level.slice(i, i + maxEntries);
      next.push({ leaf: false, children, bounds: boundsOf(children) });
    }
    level = next;
  }
  return level[0];
}
module.exports = { PackedRTree };
})(module, module.exports);

export default module.exports;
export const { PackedRTree } = module.exports;
