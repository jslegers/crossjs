/** Fixed-extent two-dimensional point quadtree. Bounds use [minX, minY, maxX, maxY]. */
export interface QuadtreePoint<T = unknown> { readonly x: number; readonly y: number; readonly data: T; }
export interface QuadtreeNodeView<T = unknown> { bounds: [number, number, number, number]; depth: number; points: QuadtreePoint<T>[]; leaf: boolean; }
export declare class Quadtree<T = unknown> {
  constructor(bounds: [number, number, number, number], options?: { capacity?: number; maxDepth?: number });
  readonly size: number;
  readonly bounds: [number, number, number, number];
  add(x: number, y: number, data?: T): QuadtreePoint<T>;
  insert(x: number, y: number, data?: T): QuadtreePoint<T>;
  remove(point: QuadtreePoint<T>): boolean;
  query(bounds: [number, number, number, number]): QuadtreePoint<T>[];
  find(x: number, y: number, radius?: number): QuadtreePoint<T> | null;
  forEach(callback: (node: QuadtreeNodeView<T>) => void): this;
  clear(): this;
}

/** Dynamic R-tree for two-dimensional axis-aligned bounding boxes. */
export interface RTreeEntry<T = unknown> { readonly bounds: readonly [number, number, number, number]; readonly data: T; }
export declare class RTree<T = unknown> {
  constructor(options?: { maxEntries?: number; minEntries?: number });
  readonly size: number;
  insert(bounds: [number, number, number, number], data?: T): RTreeEntry<T>;
  load(entries: Array<{ bounds: [number, number, number, number]; data?: T }>): this;
  remove(entry: RTreeEntry<T>): boolean;
  search(bounds: [number, number, number, number]): RTreeEntry<T>[];
  collides(bounds: [number, number, number, number]): boolean;
  /** Nearest entry by Euclidean point-to-bounds distance; null when outside maxDistance or empty. */
  nearest(x: number, y: number, maxDistance?: number): RTreeEntry<T> | null;
  /** Up to k entries ordered by Euclidean point-to-bounds distance. */
  kNearest(x: number, y: number, k: number, maxDistance?: number): RTreeEntry<T>[];
  all(): RTreeEntry<T>[];
  clear(): this;
}

/** Immutable Hilbert-packed R-tree for static two-dimensional bounding boxes. */
export declare class PackedRTree<T = unknown> {
  constructor(entries: Array<{ bounds: [number, number, number, number]; data?: T }>, options?: { maxEntries?: number });
  static from<T = unknown>(entries: Array<{ bounds: [number, number, number, number]; data?: T }>, options?: { maxEntries?: number }): PackedRTree<T>;
  readonly size: number;
  search(bounds: [number, number, number, number]): RTreeEntry<T>[];
  collides(bounds: [number, number, number, number]): boolean;
  /** Nearest entry by Euclidean point-to-bounds distance; null when outside maxDistance or empty. */
  nearest(x: number, y: number, maxDistance?: number): RTreeEntry<T> | null;
  /** Up to k entries ordered by Euclidean point-to-bounds distance. */
  kNearest(x: number, y: number, k: number, maxDistance?: number): RTreeEntry<T>[];
  all(): RTreeEntry<T>[];
}
