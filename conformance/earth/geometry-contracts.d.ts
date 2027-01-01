/**
 * Earth geometry contract draft.
 * Design-only declarations; not a published or implemented API.
 */
import type {
  EarthCRSDefinition,
  EarthCoordinateValue,
  EarthOrdinateTuple,
  EarthDimensionPolicy,
  EarthTransformOptions,
  EarthCoordinateTransform,
  EarthUnitId
} from './core-geodesy-contracts.js';

export type EarthGeometryType =
  | 'Point' | 'MultiPoint'
  | 'LineString' | 'MultiLineString'
  | 'Polygon' | 'MultiPolygon'
  | 'GeometryCollection';

export interface EarthGeometryBase {
  readonly type: EarthGeometryType;
  readonly crs: EarthCRSDefinition;
  readonly dimension: 2 | 3 | 4;
}

export interface EarthPoint extends EarthGeometryBase {
  readonly type: 'Point';
  readonly coordinate: EarthCoordinateValue;
}
export interface EarthMultiPoint extends EarthGeometryBase {
  readonly type: 'MultiPoint';
  readonly coordinates: readonly EarthCoordinateValue[];
}
export interface EarthLineString extends EarthGeometryBase {
  readonly type: 'LineString';
  readonly coordinates: readonly EarthCoordinateValue[];
}
export interface EarthMultiLineString extends EarthGeometryBase {
  readonly type: 'MultiLineString';
  readonly lines: readonly (readonly EarthCoordinateValue[])[];
}
export interface EarthLinearRing {
  readonly coordinates: readonly EarthCoordinateValue[];
}
export interface EarthPolygon extends EarthGeometryBase {
  readonly type: 'Polygon';
  /** First ring is exterior; subsequent rings are holes. */
  readonly rings: readonly EarthLinearRing[];
}
export interface EarthMultiPolygon extends EarthGeometryBase {
  readonly type: 'MultiPolygon';
  readonly polygons: readonly (readonly EarthLinearRing[])[];
}
export interface EarthGeometryCollection extends EarthGeometryBase {
  readonly type: 'GeometryCollection';
  readonly geometries: readonly EarthGeometry[];
}
export type EarthGeometry =
  | EarthPoint | EarthMultiPoint
  | EarthLineString | EarthMultiLineString
  | EarthPolygon | EarthMultiPolygon
  | EarthGeometryCollection;

export type EarthGeometryValidityIssueCode =
  | 'invalid-coordinate' | 'dimension-mismatch' | 'crs-mismatch'
  | 'too-few-positions' | 'ring-not-closed' | 'self-intersection'
  | 'hole-outside-exterior' | 'ring-intersection'
  | 'degenerate' | 'unsupported-check';

export interface EarthGeometryValidityIssue {
  readonly code: EarthGeometryValidityIssueCode;
  readonly message: string;
  readonly path: readonly (string | number)[];
  readonly details?: Readonly<Record<string, unknown>>;
}

export interface EarthGeometryValidationOptions {
  readonly structural?: boolean;
  readonly topological?: boolean;
  readonly closureTolerance?: number;
  readonly toleranceUnit?: EarthUnitId;
  readonly signal?: AbortSignal;
}

export interface EarthGeometryValidation {
  readonly structurallyValid: boolean;
  readonly topologicallyValid: boolean | null;
  readonly issues: readonly EarthGeometryValidityIssue[];
}

export type EarthMeasurementModel =
  | { readonly kind: 'planar'; readonly unit: EarthUnitId }
  | { readonly kind: 'geodesic'; readonly ellipsoidId: string; readonly unit: string }
  | { readonly kind: 'projected'; readonly unit: string; readonly expectedError?: number };

export interface EarthGeometryMeasurement {
  readonly value: number;
  readonly unit: string;
  readonly model: EarthMeasurementModel['kind'];
  readonly estimatedError?: number;
}

export interface EarthGeometryBounds {
  readonly minimum: EarthOrdinateTuple;
  readonly maximum: EarthOrdinateTuple;
  readonly crs: EarthCRSDefinition;
}

export interface EarthGeometryTransformOptions extends EarthTransformOptions {
  readonly dimensionPolicy?: EarthDimensionPolicy;
}

export interface EarthGeometryComponent {
  validate(
    geometry: EarthGeometry,
    options?: EarthGeometryValidationOptions
  ): EarthGeometryValidation;
  bounds(geometry: EarthGeometry): EarthGeometryBounds;
  length(
    geometry: EarthLineString | EarthMultiLineString,
    model: EarthMeasurementModel
  ): EarthGeometryMeasurement;
  area(
    geometry: EarthPolygon | EarthMultiPolygon,
    model: EarthMeasurementModel
  ): EarthGeometryMeasurement;
  transform(
    geometry: EarthGeometry,
    transform: EarthCoordinateTransform,
    options?: EarthGeometryTransformOptions
  ): EarthGeometry;
  createPoint(coordinate: EarthCoordinateValue): EarthPoint;
  createLineString(coordinates: readonly EarthCoordinateValue[]): EarthLineString;
  createPolygon(rings: readonly EarthLinearRing[], crs: EarthCRSDefinition): EarthPolygon;
}
