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
