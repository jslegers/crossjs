/**
 * Earth core and geodesy contract draft.
 * Design-only declarations; not a published or implemented API.
 */

export type EarthAxisDirection =
  | 'north' | 'south' | 'east' | 'west'
  | 'up' | 'down' | 'geocentricX' | 'geocentricY' | 'geocentricZ'
  | 'future' | 'past' | 'other';

export type EarthUnitId =
  | 'metre' | 'kilometre' | 'foot'
  | 'radian' | 'degree'
  | 'second' | 'millisecond'
  | 'unity';

export type EarthAxisKind = 'angular' | 'linear' | 'temporal' | 'scale' | 'other';
export type EarthCRSKind =
  | 'geographic' | 'geocentric' | 'projected'
  | 'engineering' | 'temporal' | 'compound' | 'unknown';

export interface EarthAxisDefinition {
  readonly name: string;
  readonly abbreviation?: string;
  readonly direction: EarthAxisDirection;
  readonly kind: EarthAxisKind;
  readonly unit: EarthUnitId;
  readonly minimum?: number;
  readonly maximum?: number;
  readonly wraps?: boolean;
  readonly wrapPeriod?: number;
}

export interface EarthAreaOfUse {
  readonly west: number;
  readonly south: number;
  readonly east: number;
  readonly north: number;
  readonly angularUnit: 'degree';
  readonly description?: string;
}

export interface EarthCRSDefinition {
  readonly id: string;
  readonly name: string;
  readonly kind: EarthCRSKind;
  readonly axes: readonly EarthAxisDefinition[];
  readonly datumId?: string;
  readonly coordinateEpoch?: number;
  readonly areaOfUse?: EarthAreaOfUse;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export type EarthOrdinateTuple =
  | readonly [number, number]
  | readonly [number, number, number]
  | readonly [number, number, number, number];

export interface EarthCoordinateValue {
  readonly crs: EarthCRSDefinition;
  /** Ordinates follow crs.axes order exactly. */
  readonly ordinates: EarthOrdinateTuple;
}

export interface EarthGeographicPosition {
  readonly crs: EarthCRSDefinition;
  readonly longitude: number;
  readonly latitude: number;
  readonly angularUnit: 'radian' | 'degree';
  readonly height?: number;
  readonly heightUnit?: EarthUnitId;
}

export interface EarthCartesianPosition {
  readonly x: number;
  readonly y: number;
  readonly z?: number;
  readonly linearUnit: 'metre' | 'kilometre' | 'foot';
  readonly crs: EarthCRSDefinition;
}

export type EarthEllipsoidShape =
  | { readonly kind: 'sphere' }
  | { readonly kind: 'inverseFlattening'; readonly inverseFlattening: number }
  | { readonly kind: 'semiMinorAxis'; readonly semiMinorAxis: number };

export interface EarthEllipsoidDefinition {
  readonly id: string;
  readonly name: string;
  readonly semiMajorAxis: number;
  readonly linearUnit: 'metre' | 'kilometre' | 'foot';
  /** Exactly one defining shape is selected by this discriminant. */
  readonly shape: EarthEllipsoidShape;
}

export interface EarthEllipsoidParameters {
  readonly semiMajorAxis: number;
  readonly semiMinorAxis: number;
  readonly flattening: number;
  readonly inverseFlattening: number;
  readonly firstEccentricitySquared: number;
  readonly secondEccentricitySquared: number;
  readonly linearUnit: EarthEllipsoidDefinition['linearUnit'];
}

export type EarthDimensionPolicy =
  | { readonly mode: 'preserve' }
  | { readonly mode: 'drop'; readonly sourceAxes: readonly number[] }
  | {
      readonly mode: 'supply';
      readonly values: readonly {
        readonly targetAxis: number;
        readonly value: number;
      }[];
    }
  | { readonly mode: 'reject-mismatch' };

export interface EarthTransformAccuracy {
  readonly expectedError?: number;
  readonly errorUnit?: EarthUnitId;
  readonly description?: string;
}

export interface EarthTransformDefinition {
  readonly source: EarthCRSDefinition;
  readonly target: EarthCRSDefinition;
  readonly dimensionPolicy: EarthDimensionPolicy;
  readonly accuracy?: EarthTransformAccuracy;
}

export interface EarthTransformOptions {
  readonly signal?: AbortSignal;
}

export interface EarthCoordinateTransform {
  readonly definition: EarthTransformDefinition;
  /** Synchronous scalar transform. Throws a stable Earth geodesy error on failure. */
  transform(coordinate: EarthCoordinateValue): EarthCoordinateValue;
  /**
   * Asynchronous all-or-error batch transform. Input order is preserved and no
   * partial result is returned. Cancellation rejects with EARTH_CANCELLED.
   */
  transformMany(
    coordinates: readonly EarthCoordinateValue[],
    options?: EarthTransformOptions
  ): Promise<readonly EarthCoordinateValue[]>;
}

export type EarthProjectionFailureCode =
  | 'EARTH_INVALID_COORDINATE'
  | 'EARTH_OUTSIDE_DOMAIN'
  | 'EARTH_PROJECTION_SINGULARITY'
  | 'EARTH_NUMERICAL_NON_CONVERGENCE'
  | 'EARTH_INVERSE_UNAVAILABLE';

export type EarthProjectionResult<T> =
  | { readonly ok: true; readonly value: T }
  | {
      readonly ok: false;
      readonly code: EarthProjectionFailureCode;
      readonly message?: string;
    };

export interface EarthProjectionDefinition {
  readonly id: string;
  readonly name: string;
  readonly source: EarthCRSDefinition;
  readonly target: EarthCRSDefinition;
  readonly parameters: Readonly<Record<string, number | string | boolean>>;
  readonly inverseAvailable: boolean;
}

export interface EarthProjection {
  readonly definition: EarthProjectionDefinition;
  contains(position: EarthGeographicPosition): boolean;
  forward(position: EarthGeographicPosition): EarthProjectionResult<EarthCartesianPosition>;
  /** Must equal definition.inverseAvailable. */
  readonly hasInverse: boolean;
  inverse(position: EarthCartesianPosition): EarthProjectionResult<EarthGeographicPosition>;
}

export interface EarthCRSRegistry {
  get(id: string): EarthCRSDefinition | undefined;
  has(id: string): boolean;
  register(definition: EarthCRSDefinition): () => void;
  list(): readonly EarthCRSDefinition[];
}

export interface EarthEllipsoidRegistry {
  get(id: string): EarthEllipsoidDefinition | undefined;
  has(id: string): boolean;
  register(definition: EarthEllipsoidDefinition): () => void;
  parameters(id: string): EarthEllipsoidParameters;
  list(): readonly EarthEllipsoidDefinition[];
}

export interface EarthGeodesyError extends Error {
  readonly code:
    | EarthProjectionFailureCode
    | 'EARTH_INVALID_CRS'
    | 'EARTH_UNKNOWN_CRS'
    | 'EARTH_UNSUPPORTED_TRANSFORM'
    | 'EARTH_DIMENSION_MISMATCH'
    | 'EARTH_CANCELLED'
    | 'EARTH_INVALID_ELLIPSOID';
  readonly component: 'core' | 'geodesy';
  readonly operation?: string;
  readonly details?: Readonly<Record<string, unknown>>;
}

export interface EarthCoreContract {
  validateCoordinate(value: EarthCoordinateValue): void;
  validateCRS(definition: EarthCRSDefinition): void;
}

export interface EarthGeodesyContract {
  readonly crs: EarthCRSRegistry;
  readonly ellipsoids: EarthEllipsoidRegistry;
  createTransform(definition: EarthTransformDefinition): EarthCoordinateTransform;
  createProjection(id: string, parameters?: Readonly<Record<string, unknown>>): EarthProjection;
}
