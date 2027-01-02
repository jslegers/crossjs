/**
 * Cross-platform Earth scene, view and terrain contracts.
 * Design-only declarations; not a published or implemented API.
 */
import type { EarthCRSDefinition, EarthCoordinateValue } from './core-geodesy-contracts.js';
import type { EarthSceneTileTransform, EarthSceneTileMatrix4 } from './scene-tile-transform-contracts.js';
import type { EarthImplicitTilingDescriptor } from './implicit-tiling-contracts.js';
import type { EarthGeometryBounds } from './geometry-contracts.js';
import type { EarthDataAvailability, EarthLayerDescriptor, EarthLayerId, EarthLayerState, EarthResourceMetadata, EarthSpatialLinearUnit, EarthTileAddress, EarthTileMatrixSet } from './ecosystem-interoperability-contracts.js';


export type EarthSceneTileId = string & { readonly __earthSceneTileId: unique symbol };
export type EarthSceneTileContentId = string & { readonly __earthSceneTileContentId: unique symbol };

/** Bounds are explicitly CRS-bound; adapters must convert source axis order and units. */
export type EarthSpatialVolume =
  | { readonly kind: 'bounds'; readonly bounds: EarthGeometryBounds }
  | { readonly kind: 'sphere'; readonly crs: EarthCRSDefinition; readonly center: EarthCoordinateValue; readonly radius: number; readonly radiusUnit: EarthSpatialLinearUnit }
  | { readonly kind: 'oriented-box'; readonly crs: EarthCRSDefinition; readonly center: EarthCoordinateValue; readonly halfAxes: readonly [number, number, number, number, number, number, number, number, number]; readonly axisUnit: EarthSpatialLinearUnit };

export interface EarthMetadataEntity {
  readonly classId: string;
  readonly properties: Readonly<Record<string, unknown>>;
  readonly extensions?: Readonly<Record<string, unknown>>;
  readonly extras?: unknown;
}
export interface EarthFeatureIdentity {
  readonly contentId: EarthSceneTileContentId;
  readonly featureIdSetId: string;
  readonly featureId: string | number;
}
export interface EarthFeatureReference {
  readonly identity: EarthFeatureIdentity;
  readonly metadata?: EarthMetadataEntity;
}
export interface EarthSceneTileContentDescriptor {
  readonly id: EarthSceneTileContentId;
  readonly uri: string;
  readonly mediaType?: string;
  /** Content bounds are distinct from the tile-wide enclosing volume. */
  readonly bounds?: EarthSpatialVolume;
  readonly group?: number;
  readonly metadata?: EarthMetadataEntity;
}
export interface EarthSceneTileDescriptor {
  readonly id: EarthSceneTileId;
  readonly bounds: EarthSpatialVolume;
  /** Source geometric error is a non-negative distance, not a screen-space threshold. */
  readonly geometricError: number;
  readonly geometricErrorUnit: 'metre';
  /** Optional source-local transform; composition follows parent-world × local. */
  readonly transform?: EarthSceneTileTransform;
  /** Fully composed tileset/world transform; parent-world multiplied by local. */
  readonly worldTransform: EarthSceneTileMatrix4;
  /** Camera must be inside this volume before this tile's content is requested. */
  readonly viewerRequestVolume?: EarthSpatialVolume;
  readonly metadata?: EarthMetadataEntity;
  /** Present only on a tile that begins an implicit subtree. */
  readonly implicitTiling?: EarthImplicitTilingDescriptor;
  /** Omitted refinement inherits the parent value at the source-format boundary. */
  readonly refinement: 'add' | 'replace';
  readonly children?: readonly EarthSceneTileId[];
  readonly contents: readonly EarthSceneTileContentDescriptor[];
}
export interface EarthSceneTilePayload {
  readonly tileId: EarthSceneTileId;
  readonly contentId: EarthSceneTileContentId;
  readonly mediaType: string;
  readonly data: ArrayBuffer | ArrayBufferView;
  readonly bounds?: EarthSpatialVolume;
  readonly etag?: string;
}
export interface EarthSceneTileSource {
  getRoot(options?: { readonly signal?: AbortSignal }): Promise<EarthSceneTileDescriptor>;
  getChildren(tileId: EarthSceneTileId, options?: { readonly signal?: AbortSignal }): Promise<readonly EarthSceneTileDescriptor[]>;
  getContent(tileId: EarthSceneTileId, contentId: EarthSceneTileContentId, options?: { readonly signal?: AbortSignal }): Promise<EarthSceneTilePayload | undefined>;
}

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
