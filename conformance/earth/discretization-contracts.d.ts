/**
 * Earth discretization contract draft.
 * Design-only declarations; not a published or implemented API.
 */
import type { EarthCRSDefinition, EarthCoordinateValue, EarthUnitId } from './core-geodesy-contracts.js';
import type { EarthLineString, EarthLinearRing } from './geometry-contracts.js';

export type EarthMeasurementSpace = 'source' | 'target' | 'screen';
export type EarthDiscretizationUnit = EarthUnitId | 'pixel' | 'device-pixel';

export interface EarthDiscretizationTolerance {
  readonly value: number;
  readonly unit: EarthDiscretizationUnit;
  readonly space: EarthMeasurementSpace;
}

export interface EarthMaximumSegmentLength {
  readonly value: number;
  readonly unit: EarthUnitId;
  readonly space: Exclude<EarthMeasurementSpace, 'screen'>;
}

export type EarthDiscontinuityPolicy = 'split' | 'reject';
export type EarthAntimeridianPolicy = 'preserve' | 'split' | 'reject';

export interface EarthDiscretizationOptions {
  readonly tolerance: EarthDiscretizationTolerance;
  readonly maxSegmentLength?: EarthMaximumSegmentLength;
  readonly maxDepth?: number;
  readonly maxVertices?: number;
  readonly discontinuityPolicy?: EarthDiscontinuityPolicy;
  readonly antimeridianPolicy?: EarthAntimeridianPolicy;
  readonly signal?: AbortSignal;
}

export interface EarthDiscretizedPart {
  readonly coordinates: readonly EarthCoordinateValue[];
  readonly closed: boolean;
}

export type EarthDiscretizationTermination =
  | { readonly status: 'complete' }
  | {
      readonly status: 'limit-reached';
      readonly limit: 'max-depth' | 'max-vertices';
      readonly detail?: string;
    };

export interface EarthDiscretizedPath {
  readonly crs: EarthCRSDefinition;
  readonly dimension: 2 | 3 | 4;
  readonly parts: readonly EarthDiscretizedPart[];
  readonly vertexCount: number;
  readonly maximumEstimatedError: number;
  readonly errorUnit: EarthDiscretizationUnit;
  readonly errorSpace: EarthMeasurementSpace;
  /** True only when the requested error and segment constraints were met. */
  readonly withinTolerance: boolean;
  readonly termination: EarthDiscretizationTermination;
}

export interface EarthCurveInterpolator {
  readonly crs: EarthCRSDefinition;
  readonly dimension: 2 | 3 | 4;
  readonly parameterDomain: readonly [number, number];
  evaluate(parameter: number): EarthCoordinateValue;
}

export interface EarthDiscretizer {
  line(line: EarthLineString, options: EarthDiscretizationOptions): EarthDiscretizedPath;
  ring(ring: EarthLinearRing, crs: EarthCRSDefinition, options: EarthDiscretizationOptions): EarthDiscretizedPath;
  curve(curve: EarthCurveInterpolator, options: EarthDiscretizationOptions): EarthDiscretizedPath;
}
