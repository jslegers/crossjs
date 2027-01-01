/**
 * Earth geometry contract draft.
 * Design-only declarations; not a published or implemented API.
 */
import type {
  EarthCRSDefinition,
  EarthCoordinateValue,
  EarthOrdinateTuple,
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
  /** Members must share this collection's CRS and coordinate dimension. */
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
  /** Compared in the declared coordinate space and toleranceUnit. */
  readonly closureTolerance?: number;
  readonly toleranceUnit?: EarthUnitId;
  readonly signal?: AbortSignal;
}

export interface EarthGeometryValidation {
  readonly structurallyValid: boolean;
  /** null means the topological check was not requested or is unsupported. */
  readonly topologicallyValid: boolean | null;
  readonly issues: readonly EarthGeometryValidityIssue[];
}

export type EarthAreaUnit = 'square-metre' | 'square-kilometre' | 'square-foot';
export type EarthMeasurementUnit = EarthUnitId | EarthAreaUnit;

export type EarthMeasurementModel =
  | { readonly kind: 'planar'; readonly unit: EarthMeasurementUnit }
  | {
      readonly kind: 'geodesic';
      readonly ellipsoidId: string;
      readonly unit: EarthMeasurementUnit;
    }
  | {
      readonly kind: 'projected';
      readonly unit: EarthMeasurementUnit;
      readonly expectedError?: number;
      readonly errorUnit?: EarthUnitId;
    };

export interface EarthGeometryMeasurement {
  readonly value: number;
  readonly unit: EarthMeasurementUnit;
  readonly model: EarthMeasurementModel['kind'];
  readonly estimatedError?: number;
}

export interface EarthGeometryBounds {
  readonly minimum: EarthOrdinateTuple;
  readonly maximum: EarthOrdinateTuple;
  readonly crs: EarthCRSDefinition;
  /** Axis indexes whose intervals cross a declared wrap discontinuity. */
  readonly wrapsAxes?: readonly number[];
}

export interface EarthGeometryTransformOptions extends EarthTransformOptions {}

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
  /** Returns a new value; failure must not expose a partially transformed geometry. */
  transform<T extends EarthGeometry>(
    geometry: T,
    transform: EarthCoordinateTransform,
    options?: EarthGeometryTransformOptions
  ): T;
  createPoint(coordinate: EarthCoordinateValue): EarthPoint;
  createMultiPoint(coordinates: readonly EarthCoordinateValue[]): EarthMultiPoint;
  createLineString(coordinates: readonly EarthCoordinateValue[]): EarthLineString;
  createMultiLineString(lines: readonly (readonly EarthCoordinateValue[])[]): EarthMultiLineString;
  createLinearRing(coordinates: readonly EarthCoordinateValue[]): EarthLinearRing;
  createPolygon(rings: readonly EarthLinearRing[], crs: EarthCRSDefinition): EarthPolygon;
  createMultiPolygon(polygons: readonly (readonly EarthLinearRing[])[], crs: EarthCRSDefinition): EarthMultiPolygon;
  createCollection(geometries: readonly EarthGeometry[], crs: EarthCRSDefinition): EarthGeometryCollection;
}
