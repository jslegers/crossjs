/** Design-only Earth spatial contract; not a published API. */
import type { EarthCRSDefinition } from './core-geodesy-contracts.js';
import type { EarthGeometry, EarthGeometryBounds, EarthMeasurementModel } from './geometry-contracts.js';
export type EarthSpatialRelation = 'intersects' | 'contains' | 'within' | 'touches' | 'disjoint';
export interface EarthSpatialItem<T = unknown> {
  readonly id: string;
  readonly geometry: EarthGeometry;
  readonly bounds: EarthGeometryBounds;
  readonly value?: T;
}
export interface EarthSpatialQueryBase {
  readonly crs: EarthCRSDefinition;
  readonly signal?: AbortSignal;
  readonly orderBy?: 'id' | 'insertion';
  readonly limit?: number;
}
export interface EarthBoundsQuery extends EarthSpatialQueryBase {
  readonly kind: 'bounds';
  readonly bounds: EarthGeometryBounds;
  readonly relation?: 'intersects' | 'contains' | 'within';
}
export type EarthGeometryQuery = EarthSpatialQueryBase & (
  | {
      readonly kind: 'geometry';
      readonly geometry: EarthGeometry;
      readonly relation: Exclude<EarthSpatialRelation, 'disjoint'>;
      readonly precision: 'broad-phase';
    }
  | {
      readonly kind: 'geometry';
      readonly geometry: EarthGeometry;
      readonly relation: EarthSpatialRelation;
      readonly precision: 'exact';
    }
);
export interface EarthNearestQuery extends EarthSpatialQueryBase {
  readonly kind: 'nearest';
  readonly geometry: EarthGeometry;
  readonly count: number;
  readonly maxDistance?: number;
  readonly measurement: EarthMeasurementModel;
}
export type EarthSpatialQuery = EarthBoundsQuery | EarthGeometryQuery | EarthNearestQuery;
export interface EarthSpatialMatch<T = unknown> {
  readonly item: EarthSpatialItem<T>;
  /** Present for nearest queries; expressed in the query measurement unit. */
  readonly distance?: number;
}
export interface EarthSpatialQueryResult<T = unknown> {
  readonly matches: readonly EarthSpatialMatch<T>[];
  readonly snapshotVersion: number;
  readonly complete: boolean;
  readonly truncated: boolean;
}
export interface EarthSpatialIndexOptions {
  readonly crs: EarthCRSDefinition;
  readonly strategy?: 'dynamic' | 'packed-static';
  readonly nodeCapacity?: number;
  readonly maxDepth?: number;
}
export interface EarthSpatialIndex<T = unknown> {
  readonly crs: EarthCRSDefinition;
  readonly strategy: 'dynamic' | 'packed-static';
  readonly version: number;
  readonly size: number;
  /** Packed-static indexes reject mutations. Duplicate IDs fail unless replace is true. */
  insert(item: EarthSpatialItem<T>, options?: { readonly replace?: boolean }): number;
  /** Updating an unknown ID fails without changing state or version. */
  update(item: EarthSpatialItem<T>): number;
  remove(id: string): boolean;
  clear(): number;
  query(query: EarthSpatialQuery): EarthSpatialQueryResult<T>;
  queryAsync(query: EarthSpatialQuery): Promise<EarthSpatialQueryResult<T>>;
  get(id: string): EarthSpatialItem<T> | undefined;
  snapshot(): EarthSpatialIndexSnapshot<T>;
}
export interface EarthSpatialIndexSnapshot<T = unknown> {
  readonly crs: EarthCRSDefinition;
  readonly version: number;
  readonly items: readonly EarthSpatialItem<T>[];
}
export interface EarthSpatialComponent {
  createIndex<T = unknown>(options: EarthSpatialIndexOptions, items?: readonly EarthSpatialItem<T>[]): EarthSpatialIndex<T>;
  intersects(a: EarthGeometry, b: EarthGeometry): boolean;
  relate(a: EarthGeometry, b: EarthGeometry): EarthSpatialRelation;
  distance(a: EarthGeometry, b: EarthGeometry, measurement: EarthMeasurementModel): number;
}
