/**
 * Cross-ecosystem Earth interoperability contracts.
 * Design-only declarations; not a published or implemented API.
 * These contracts describe portable geospatial capabilities and data exchange.
 */
import type { EarthCRSDefinition, EarthCoordinateValue, EarthUnitId } from './core-geodesy-contracts.js';
import type { EarthGeometry } from './geometry-contracts.js';
import type { EarthGeometryBounds } from './geometry-contracts.js';
import type { EarthTerrainSource } from './scene-terrain-contracts.js';

export type EarthResourceId = string & { readonly __earthResourceId: unique symbol };
export type EarthLayerId = string & { readonly __earthLayerId: unique symbol };
export type EarthFeatureId = string | number;
export type EarthSpatialLinearUnit = 'metre' | 'kilometre' | 'foot';

export interface EarthAttribution { readonly title: string; readonly uri?: string; readonly required?: boolean; }
export interface EarthResourceLink { readonly rel: string; readonly href: string; readonly mediaType?: string; readonly title?: string; readonly method?: 'GET' | 'POST'; }
export interface EarthResourceMetadata {
  readonly id: EarthResourceId; readonly title: string; readonly description?: string;
  readonly mediaType?: string; readonly updatedAt?: string;
  readonly attribution?: readonly EarthAttribution[];
  readonly links?: readonly EarthResourceLink[];
  readonly extensions?: Readonly<Record<string, unknown>>;
}
export type EarthDataAvailability =
  | { readonly state: 'available' }
  | { readonly state: 'partial'; readonly reason?: string }
  | { readonly state: 'unavailable'; readonly reason?: string }
  | { readonly state: 'unknown' };
export interface EarthSpatialExtent { readonly bounds: EarthGeometryBounds; readonly temporal?: readonly [string, string]; }
export interface EarthPageRequest { readonly limit?: number; readonly cursor?: string; readonly signal?: AbortSignal; }
export interface EarthPage<T> { readonly items: readonly T[]; readonly nextCursor?: string; readonly complete: boolean; }

export interface EarthFeaturePropertyDefinition {
  readonly name: string; readonly title?: string;
  readonly valueType: 'string' | 'number' | 'integer' | 'boolean' | 'date' | 'datetime' | 'json' | 'unknown';
  readonly nullable: boolean; readonly unit?: string; readonly description?: string;
}
export interface EarthFeatureSchema {
  readonly id: string; readonly title?: string;
  readonly geometryTypes: readonly EarthGeometry['type'][];
  readonly properties: readonly EarthFeaturePropertyDefinition[];
}
export interface EarthFeature { readonly id: EarthFeatureId; readonly geometry?: EarthGeometry; readonly properties: Readonly<Record<string, unknown>>; readonly version?: string; }
export interface EarthFeatureCollectionDescriptor extends EarthResourceMetadata {
  readonly kind: 'features'; readonly schema: EarthFeatureSchema; readonly crs: EarthCRSDefinition;
  readonly extent?: EarthSpatialExtent; readonly availability: EarthDataAvailability;
}
export type EarthFeatureFilter =
  | { readonly kind: 'comparison'; readonly property: string; readonly operator: 'eq' | 'ne' | 'lt' | 'lte' | 'gt' | 'gte'; readonly value: unknown }
  | { readonly kind: 'in'; readonly property: string; readonly values: readonly unknown[] }
  | { readonly kind: 'and' | 'or'; readonly expressions: readonly EarthFeatureFilter[] }
  | { readonly kind: 'not'; readonly expression: EarthFeatureFilter };
export interface EarthFeatureQuery { readonly bounds?: EarthGeometryBounds; readonly filter?: EarthFeatureFilter; readonly limit?: number; readonly cursor?: string; readonly signal?: AbortSignal; }
export interface EarthFeatureSource {
  describe(options?: { readonly signal?: AbortSignal }): Promise<EarthFeatureCollectionDescriptor>;
  /** Query results preserve provider order unless a request explicitly asks otherwise; abort rejects iteration. */
  query(request?: EarthFeatureQuery): AsyncIterable<EarthFeature>;
  get(id: EarthFeatureId, options?: { readonly signal?: AbortSignal }): Promise<EarthFeature | undefined>;
}

export interface EarthRasterBand {
  readonly index: number; readonly name?: string;
  readonly valueType: 'uint8' | 'int8' | 'uint16' | 'int16' | 'uint32' | 'int32' | 'float32' | 'float64';
  readonly unit?: string; readonly noDataValue?: number; readonly scale?: number; readonly offset?: number;
}
export interface EarthRasterGridDefinition {
  readonly width: number; readonly height: number; readonly crs: EarthCRSDefinition;
  /** Affine coefficients [a,b,c,d,e,f]: ordinate0=a*column+b*row+c; ordinate1=d*column+e*row+f. Input uses pixel-corner coordinates. */
  readonly pixelToCoordinate: readonly [number, number, number, number, number, number];
  readonly bands: readonly EarthRasterBand[]; readonly pixelInterpretation: 'area' | 'point';
}
export interface EarthRasterDescriptor extends EarthResourceMetadata {
  readonly kind: 'raster'; readonly grid: EarthRasterGridDefinition;
  readonly extent: EarthSpatialExtent; readonly availability: EarthDataAvailability;
}
export interface EarthRasterWindow { readonly x: number; readonly y: number; readonly width: number; readonly height: number; readonly bands?: readonly number[]; readonly signal?: AbortSignal; }
export interface EarthRasterBlock {
  readonly x: number; readonly y: number; readonly width: number; readonly height: number;
  /** Each value buffer corresponds positionally to one selected band and contains width*height samples. */
  readonly bands: readonly number[]; readonly values: readonly ArrayBufferView[];
  readonly sampleOrder: 'row-major'; readonly complete: true;
}
export interface EarthRasterSource {
  describe(options?: { readonly signal?: AbortSignal }): Promise<EarthRasterDescriptor>;
  read(window: EarthRasterWindow): Promise<EarthRasterBlock>;
}

export interface EarthElevationDescriptor extends EarthResourceMetadata {
  readonly kind: 'elevation'; readonly crs: EarthCRSDefinition;
  readonly horizontalExtent: EarthSpatialExtent; readonly verticalUnit: EarthSpatialLinearUnit;
  readonly verticalReference?: string; readonly noDataValue?: number;
  readonly availability: EarthDataAvailability;
}
export type EarthElevationSample =
  | { readonly state: 'value'; readonly elevation: number; readonly unit: EarthSpatialLinearUnit; readonly verticalReference?: string }
  | { readonly state: 'no-data' }
  | { readonly state: 'outside-coverage' };
export interface EarthElevationSource {
  describe(options?: { readonly signal?: AbortSignal }): Promise<EarthElevationDescriptor>;
  /** Each coordinate must use the descriptor CRS; input order is preserved in the result. */
  sample(coordinates: readonly EarthCoordinateValue[], options?: { readonly signal?: AbortSignal }): Promise<readonly EarthElevationSample[]>;
}

export interface EarthTileMatrix {
  readonly id: string; readonly scaleDenominator: number; readonly cellSize: number; readonly cellSizeUnit: EarthUnitId;
  readonly tileWidth: number; readonly tileHeight: number;
  readonly matrixWidth: number; readonly matrixHeight: number;
  /** Origin ordinates follow the matrix-set CRS axis order. */
  readonly origin: readonly [number, number];
}
export interface EarthTileMatrixSet { readonly id: string; readonly crs: EarthCRSDefinition; readonly cornerOfOrigin: 'top-left' | 'bottom-left'; readonly matrices: readonly EarthTileMatrix[]; }
export interface EarthTileAddress { readonly matrixSetId: string; readonly matrixId: string; readonly column: number; readonly row: number; }
export interface EarthTilePayload { readonly address: EarthTileAddress; readonly mediaType: string; readonly data: ArrayBuffer | ArrayBufferView; readonly etag?: string; readonly expiresAt?: string; }
export interface EarthTileSource { readonly matrixSet: EarthTileMatrixSet; getTile(address: EarthTileAddress, options?: { readonly signal?: AbortSignal }): Promise<EarthTilePayload | undefined>; }

export type EarthLayerContent =
  | { readonly kind: 'features'; readonly source: EarthFeatureSource }
  | { readonly kind: 'raster'; readonly source: EarthRasterSource }
  | { readonly kind: 'elevation'; readonly source: EarthElevationSource }
  | { readonly kind: 'terrain'; readonly source: EarthTerrainSource }
  | { readonly kind: 'tiles'; readonly source: EarthTileSource }
  | { readonly kind: 'map-image'; readonly source: EarthMapImageSource }
  | { readonly kind: 'scene-tiles'; readonly source: EarthSceneTileSource }
  | { readonly kind: 'point-cloud'; readonly source: EarthPointCloudSource };
export interface EarthLayerDescriptor { readonly id: EarthLayerId; readonly title: string; readonly visibleByDefault: boolean; readonly content: EarthLayerContent; readonly attribution?: readonly EarthAttribution[]; }
/** Opacity is constrained to [0,1]; order is stable within its owning collection. */
export interface EarthLayerState { readonly id: EarthLayerId; readonly visible: boolean; readonly opacity: number; readonly order: number; }
export interface EarthLayerCollection { list(options?: EarthPageRequest): Promise<EarthPage<EarthLayerDescriptor>>; get(id: EarthLayerId): Promise<EarthLayerDescriptor | undefined>; }
export interface EarthDataCatalog { list(options?: EarthPageRequest): Promise<EarthPage<EarthResourceMetadata>>; get(id: EarthResourceId, options?: { readonly signal?: AbortSignal }): Promise<EarthResourceMetadata | undefined>; }

export type EarthServiceBindingKind = 'features' | 'raster' | 'elevation' | 'terrain' | 'tiles' | 'map-image' | 'scene-tiles' | 'point-cloud' | 'metadata';
export interface EarthServiceBinding { readonly kind: EarthServiceBindingKind; readonly resourceId: EarthResourceId; readonly mediaTypes: readonly string[]; readonly links: readonly EarthResourceLink[]; }
export interface EarthServiceDescription extends EarthResourceMetadata { readonly bindings: readonly EarthServiceBinding[]; readonly conformsTo: readonly string[]; }
/** Optional protocol bridge; deliberately excludes server deployment and administration. */
export interface EarthServiceCatalog { describe(options?: { readonly signal?: AbortSignal }): Promise<EarthServiceDescription>; listResources(options?: EarthPageRequest): Promise<EarthPage<EarthResourceMetadata>>; }
export interface EarthDataProvider {
  readonly id: string; readonly title: string; supports(kind: EarthServiceBindingKind): boolean;
  openFeatureSource?(binding: EarthServiceBinding): Promise<EarthFeatureSource>;
  openRasterSource?(binding: EarthServiceBinding): Promise<EarthRasterSource>;
  openElevationSource?(binding: EarthServiceBinding): Promise<EarthElevationSource>;
  openTerrainSource?(binding: EarthServiceBinding): Promise<EarthTerrainSource>;
  openTileSource?(binding: EarthServiceBinding): Promise<EarthTileSource>;
  openMapImageSource?(binding: EarthServiceBinding): Promise<EarthMapImageSource>;
  openSceneTileSource?(binding: EarthServiceBinding): Promise<EarthSceneTileSource>;
  openPointCloudSource?(binding: EarthServiceBinding): Promise<EarthPointCloudSource>;
}

/** Portable spatial volume variants for streamed scene content. */
export type EarthSpatialVolume =
  | { readonly kind: 'bounds'; readonly bounds: EarthGeometryBounds }
  | { readonly kind: 'sphere'; readonly crs: EarthCRSDefinition; readonly unit: EarthSpatialLinearUnit; readonly center: readonly [number, number, number]; readonly radius: number }
  | { readonly kind: 'oriented-box'; readonly crs: EarthCRSDefinition; readonly unit: EarthSpatialLinearUnit; readonly center: readonly [number, number, number]; readonly halfAxes: readonly [number, number, number, number, number, number, number, number, number] };

export type EarthTileRefinement = 'replace' | 'add';
export interface EarthSceneTileDescriptor {
  readonly id: string;
  readonly volume: EarthSpatialVolume;
  /** Geometric error and its unit are explicit; the value is non-negative. */
  readonly geometricError: number;
  readonly geometricErrorUnit: EarthSpatialLinearUnit;
  readonly refinement: EarthTileRefinement;
  readonly contentMediaTypes: readonly string[];
  readonly children?: readonly EarthSceneTileDescriptor[];
}
export interface EarthSceneTilePayload {
  readonly tileId: string;
  readonly mediaType: string;
  readonly data: ArrayBuffer | ArrayBufferView;
  readonly bounds?: EarthSpatialVolume;
}
export interface EarthSceneTileSource {
  readonly crs: EarthCRSDefinition;
  readonly root: EarthSceneTileDescriptor;
  /** Child descriptors may be fetched lazily to avoid materializing a complete hierarchy. */
  getChildren(tileId: string, options?: { readonly signal?: AbortSignal }): Promise<readonly EarthSceneTileDescriptor[]>;
  getContent(tileId: string, options?: { readonly signal?: AbortSignal }): Promise<readonly EarthSceneTilePayload[]>;
}

export interface EarthPointCloudAttribute {
  readonly name: string;
  readonly semantic: 'position' | 'color' | 'intensity' | 'classification' | 'normal' | 'time' | 'custom';
  readonly valueType: 'uint8' | 'int8' | 'uint16' | 'int16' | 'uint32' | 'int32' | 'float32' | 'float64';
  readonly components: number;
  readonly unit?: string;
}
export interface EarthPointCloudDescriptor extends EarthResourceMetadata {
  readonly kind: 'point-cloud';
  readonly crs: EarthCRSDefinition;
  readonly attributes: readonly EarthPointCloudAttribute[];
  readonly pointCount?: number;
  readonly extent: EarthSpatialExtent;
  readonly availability: EarthDataAvailability;
}
export interface EarthPointCloudQuery {
  readonly bounds?: EarthGeometryBounds;
  readonly attributes?: readonly string[];
  readonly limit?: number;
  readonly signal?: AbortSignal;
}
export interface EarthPointCloudChunk {
  /** Positions contain exactly pointCount triples in the declared CRS axis order; each named attribute contains pointCount items. */
  readonly pointCount: number;
  readonly positions: Float32Array | Float64Array;
  /** Attribute buffers contain pointCount records and do not duplicate positions. */
  readonly attributes: Readonly<Record<string, ArrayBufferView>>;
  readonly crs: EarthCRSDefinition;
  readonly bounds: EarthGeometryBounds;
}
export interface EarthPointCloudSource {
  describe(options?: { readonly signal?: AbortSignal }): Promise<EarthPointCloudDescriptor>;
  query(request?: EarthPointCloudQuery): AsyncIterable<EarthPointCloudChunk>;
}

/** A protocol-neutral request for a server- or locally-rendered map image. */
export interface EarthMapImageRequest {
  readonly bounds: EarthGeometryBounds;
  readonly width: number;
  readonly height: number;
  readonly styleId?: string;
  readonly time?: string;
  readonly signal?: AbortSignal;
}
export interface EarthMapImagePayload {
  readonly bounds: EarthGeometryBounds;
  readonly width: number;
  readonly height: number;
  readonly mediaType: string;
  readonly data: ArrayBuffer | ArrayBufferView;
  readonly attribution?: readonly EarthAttribution[];
}
export interface EarthMapImageSource {
  render(request: EarthMapImageRequest): Promise<EarthMapImagePayload>;
}
