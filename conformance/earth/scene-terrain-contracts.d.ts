/**
 * Cross-platform Earth scene, view and terrain contracts.
 * Design-only declarations; not a published or implemented API.
 */
import type { EarthCRSDefinition, EarthCoordinateValue } from './core-geodesy-contracts.js';
import type { EarthGeometryBounds } from './geometry-contracts.js';
import type { EarthDataAvailability, EarthLayerDescriptor, EarthLayerId, EarthLayerState, EarthResourceMetadata, EarthSpatialLinearUnit, EarthTileAddress, EarthTileMatrixSet } from './ecosystem-interoperability-contracts.js';

export type EarthViewMode = '2d' | '2.5d' | '3d';
export interface EarthViewport {
  readonly width: number;
  readonly height: number;
  readonly devicePixelRatio: number;
}
export interface EarthQuaternion {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
}
export interface EarthCameraOrientation {
  readonly frame: 'local-east-north-up';
  /** Rotation maps the camera-local frame into the declared local ENU frame. */
  readonly rotation: EarthQuaternion;
}
export interface EarthCameraPose {
  readonly position: EarthCoordinateValue;
  readonly orientation: EarthCameraOrientation;
}
export type EarthCameraProjection =
  | { readonly kind: 'perspective'; readonly verticalFieldOfViewRadians: number; readonly near: number; readonly far: number; readonly distanceUnit: EarthSpatialLinearUnit }
  | { readonly kind: 'orthographic'; readonly width: number; readonly height: number; readonly near: number; readonly far: number; readonly distanceUnit: EarthSpatialLinearUnit };
export interface EarthViewState {
  readonly mode: EarthViewMode;
  readonly crs: EarthCRSDefinition;
  readonly viewport: EarthViewport;
  readonly camera: EarthCameraPose;
  readonly projection: EarthCameraProjection;
}
export interface EarthScreenPoint {
  readonly x: number;
  readonly y: number;
  readonly origin: 'top-left';
  readonly space: 'css-pixel' | 'device-pixel';
}
export type EarthMapToScreenResult =
  | { readonly state: 'visible'; readonly point: EarthScreenPoint; readonly normalizedDepth: number }
  | { readonly state: 'outside-view' | 'behind-camera' | 'outside-domain' };
export type EarthScreenToMapResult =
  | { readonly state: 'position'; readonly position: EarthCoordinateValue }
  | { readonly state: 'no-intersection' | 'outside-domain' };
export interface EarthViewTransform {
  readonly state: EarthViewState;
  mapToScreen(position: EarthCoordinateValue, space: EarthScreenPoint['space']): EarthMapToScreenResult;
  screenToMap(point: EarthScreenPoint, targetCRS: EarthCRSDefinition, surface?: 'nearest' | 'terrain' | 'ellipsoid'): EarthScreenToMapResult;
}

export interface EarthLayerPresentation {
  readonly minimumScaleDenominator?: number;
  readonly maximumScaleDenominator?: number;
  readonly temporalRange?: readonly [string, string];
  readonly blendMode?: 'normal' | 'multiply' | 'screen' | 'add';
}
export interface EarthSceneLayer {
  readonly descriptor: EarthLayerDescriptor;
  readonly state: EarthLayerState;
  readonly presentation?: EarthLayerPresentation;
}
export interface EarthSceneSnapshot {
  readonly id: string;
  readonly version: number;
  readonly view: EarthViewState;
  readonly layers: readonly EarthSceneLayer[];
}
export type EarthSceneOperation =
  | { readonly kind: 'add-layer'; readonly descriptor: EarthLayerDescriptor; readonly state?: Partial<Omit<EarthLayerState, 'id'>>; readonly presentation?: EarthLayerPresentation }
  | { readonly kind: 'remove-layer'; readonly layerId: EarthLayerId }
  | { readonly kind: 'set-layer-state'; readonly layerId: EarthLayerId; readonly state: Partial<Omit<EarthLayerState, 'id'>> }
  | { readonly kind: 'set-layer-presentation'; readonly layerId: EarthLayerId; readonly presentation: EarthLayerPresentation }
  | { readonly kind: 'set-view'; readonly view: EarthViewState };
export interface EarthSceneModel {
  snapshot(): EarthSceneSnapshot;
  /** Applies all operations atomically and increments version once on success. */
  apply(operations: readonly EarthSceneOperation[]): EarthSceneSnapshot;
}

export interface EarthTerrainDescriptor extends EarthResourceMetadata {
  readonly kind: 'terrain';
  readonly crs: EarthCRSDefinition;
  readonly verticalUnit: EarthSpatialLinearUnit;
  readonly verticalReference?: string;
  readonly extent: { readonly bounds: EarthGeometryBounds };
  readonly tileMatrixSet: EarthTileMatrixSet;
  readonly availability: EarthDataAvailability;
}
export interface EarthTerrainTile {
  readonly address: EarthTileAddress;
  readonly width: number;
  readonly height: number;
  /** Row-major height samples; one value per grid position, so heights.length equals width*height. */
  readonly heights: Float32Array | Float64Array;
  readonly noDataValue?: number;
  /** Bounds use the terrain descriptor CRS; min/max use verticalUnit. */
  readonly bounds: EarthGeometryBounds;
  readonly sampleOrder: 'row-major';
  readonly minimumHeight?: number;
  readonly maximumHeight?: number;
  readonly verticalUnit: EarthSpatialLinearUnit;
  readonly verticalReference?: string;
}
export interface EarthTerrainSource {
  describe(options?: { readonly signal?: AbortSignal }): Promise<EarthTerrainDescriptor>;
  getTile(address: EarthTileAddress, options?: { readonly signal?: AbortSignal }): Promise<EarthTerrainTile | undefined>;
}
