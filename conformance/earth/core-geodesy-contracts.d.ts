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

export interface EarthAxisBase {
  readonly name: string;
  readonly abbreviation?: string;
  readonly minimum?: number;
  readonly maximum?: number;
}
export type EarthAxisDefinition =
  | (EarthAxisBase & { readonly kind: 'angular'; readonly direction: 'north' | 'south' | 'east' | 'west'; readonly unit: 'radian' | 'degree'; readonly wraps?: boolean; readonly wrapPeriod?: number })
  | (EarthAxisBase & { readonly kind: 'linear'; readonly direction: 'north' | 'south' | 'east' | 'west' | 'up' | 'down' | 'geocentricX' | 'geocentricY' | 'geocentricZ'; readonly unit: 'metre' | 'kilometre' | 'foot' })
  | (EarthAxisBase & { readonly kind: 'temporal'; readonly direction: 'future' | 'past'; readonly unit: 'second' | 'millisecond' })
  | (EarthAxisBase & { readonly kind: 'scale'; readonly direction: 'other'; readonly unit: 'unity' })
  | (EarthAxisBase & { readonly kind: 'other'; readonly direction: 'other'; readonly unit: EarthUnitId });

export interface EarthAreaOfUse {
  readonly west: number;
  readonly south: number;
  readonly east: number;
  readonly north: number;
  readonly angularUnit: 'degree';
  readonly description?: string;
}

export interface EarthCRSDefinition<Axes extends readonly EarthAxisDefinition[] = readonly EarthAxisDefinition[], Kind extends EarthCRSKind = EarthCRSKind> {
  readonly id: string;
  readonly name: string;
  readonly kind: Kind;
  readonly axes: Axes;
  readonly datumId?: string;
  readonly coordinateEpoch?: number;
  readonly areaOfUse?: EarthAreaOfUse;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export type EarthOrdinateTuple =
  | readonly [number, number]
  | readonly [number, number, number]
  | readonly [number, number, number, number];

export type EarthOrdinateTupleFor<Axes extends readonly EarthAxisDefinition[]> =
  number extends Axes['length'] ? EarthOrdinateTuple
    : Axes extends readonly [EarthAxisDefinition, EarthAxisDefinition] ? readonly [number, number]
      : Axes extends readonly [EarthAxisDefinition, EarthAxisDefinition, EarthAxisDefinition] ? readonly [number, number, number]
        : Axes extends readonly [EarthAxisDefinition, EarthAxisDefinition, EarthAxisDefinition, EarthAxisDefinition] ? readonly [number, number, number, number]
          : never;
export interface EarthCoordinateValue<CRS extends EarthCRSDefinition = EarthCRSDefinition> {
  readonly crs: CRS;
  /** Ordinates follow crs.axes order exactly and match its declared tuple dimension when known. */
  readonly ordinates: EarthOrdinateTupleFor<CRS['axes']>;
}

export interface EarthGeographicPosition<CRS extends EarthCRSDefinition<readonly EarthAxisDefinition[], 'geographic'> = EarthCRSDefinition<readonly EarthAxisDefinition[], 'geographic'>> {
  readonly crs: CRS;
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

export interface EarthSourceAxisMapping { readonly kind: 'source'; readonly targetAxis: number; readonly sourceAxis: number; }
export interface EarthConstantAxisMapping { readonly kind: 'constant'; readonly targetAxis: number; readonly value: number; }
export type EarthTargetAxisMapping = EarthSourceAxisMapping | EarthConstantAxisMapping;
/** Each target axis maps exactly once; source axes are unique and any dropped axes are explicit. */
export type EarthDimensionPolicy =
  | { readonly mode: 'preserve'; readonly targetAxes: readonly EarthSourceAxisMapping[] }
  | { readonly mode: 'drop'; readonly targetAxes: readonly EarthSourceAxisMapping[]; readonly droppedSourceAxes: readonly number[] }
  | { readonly mode: 'supply'; readonly targetAxes: readonly EarthTargetAxisMapping[]; readonly droppedSourceAxes: readonly number[] }
  | { readonly mode: 'reject-mismatch'; readonly targetAxes: readonly EarthSourceAxisMapping[] };

export interface EarthTransformAccuracy {
  readonly expectedError?: number;
  readonly errorUnit?: EarthUnitId;
  readonly description?: string;
}

export interface EarthTransformDefinition<Source extends EarthCRSDefinition = EarthCRSDefinition, Target extends EarthCRSDefinition = EarthCRSDefinition> {
  readonly source: Source;
  readonly target: Target;
  readonly dimensionPolicy: EarthDimensionPolicy;
  readonly accuracy?: EarthTransformAccuracy;
}

export interface EarthTransformOptions {
  readonly signal?: AbortSignal;
}

export interface EarthCoordinateTransform<Source extends EarthCRSDefinition = EarthCRSDefinition, Target extends EarthCRSDefinition = EarthCRSDefinition> {
  readonly definition: EarthTransformDefinition<Source, Target>;
  /** Synchronous scalar transform. Throws a stable Earth geodesy error on failure. */
  transform(coordinate: EarthCoordinateValue<Source>): EarthCoordinateValue<Target>;
  /**
   * Asynchronous all-or-error batch transform. Input order is preserved and no
   * partial result is returned. Cancellation rejects with EARTH_CANCELLED.
   */
  transformMany(
    coordinates: readonly EarthCoordinateValue<Source>[],
    options?: EarthTransformOptions
  ): Promise<readonly EarthCoordinateValue<Target>[]>;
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

export interface EarthProjectionDefinition<InverseAvailable extends boolean = boolean> {
  readonly id: string;
  readonly name: string;
  readonly source: EarthCRSDefinition;
  readonly target: EarthCRSDefinition;
  readonly parameters: Readonly<Record<string, number | string | boolean>>;
  readonly inverseAvailable: InverseAvailable;
}
export type EarthProjection =
  | { readonly definition: EarthProjectionDefinition<true>; readonly hasInverse: true; contains(position: EarthGeographicPosition): boolean; forward(position: EarthGeographicPosition): EarthProjectionResult<EarthCartesianPosition>; inverse(position: EarthCartesianPosition): EarthProjectionResult<EarthGeographicPosition>; }
  | { readonly definition: EarthProjectionDefinition<false>; readonly hasInverse: false; contains(position: EarthGeographicPosition): boolean; forward(position: EarthGeographicPosition): EarthProjectionResult<EarthCartesianPosition>; inverse?: never; };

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
