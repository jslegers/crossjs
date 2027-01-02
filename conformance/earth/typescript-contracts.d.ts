/**
 * Earth TypeScript contract draft.
 *
 * DESIGN ONLY: these declarations describe proposed component boundaries.
 * They are not yet the package's supported public API and must not be
 * re-exported from the package entry point until corresponding implementations
 * and conformance tests exist.
 */

export type EarthBackendKind = 'javascript' | 'wasm' | 'webgpu';
export type EarthBackendPreference = EarthBackendKind | 'auto';

export type EarthUnit = 'metre' | 'kilometre' | 'foot' | 'radian' | 'degree';
export type CoordinateDimension = 2 | 3 | 4;
export type AxisOrder = 'xy' | 'yx' | 'xyz' | 'xzy' | 'yxz' | 'yzx' | 'zxy' | 'zyx';

export interface EarthErrorDetails {
  readonly code: string;
  readonly component: string;
  readonly operation?: string;
  readonly details?: Readonly<Record<string, unknown>>;
}

export class EarthError extends Error {
  readonly code: string;
  readonly component: string;
  readonly operation?: string;
  readonly details?: Readonly<Record<string, unknown>>;
  constructor(message: string, details: EarthErrorDetails);
}

export class EarthValidationError extends EarthError {}
export class EarthUnsupportedOperationError extends EarthError {}
export class EarthBackendUnavailableError extends EarthError {}
export class EarthDataUnavailableError extends EarthError {}

export interface EarthVec2 { readonly x: number; readonly y: number }
export interface EarthVec3 extends EarthVec2 { readonly z: number }
export interface EarthVec4 extends EarthVec3 { readonly w: number }
export interface EarthExtent2D {
  readonly minX: number; readonly minY: number;
  readonly maxX: number; readonly maxY: number;
}
export interface EarthBounds3D {
  readonly min: EarthVec3;
  readonly max: EarthVec3;
}
export interface EarthColor {
  readonly red: number; readonly green: number;
  readonly blue: number; readonly alpha: number;
}
export interface EarthNumericView {
  readonly data: ArrayBufferView;
  readonly length: number;
  readonly stride: number;
  readonly offset: number;
  readonly owned: boolean;
}

export interface EarthCoordinateReferenceSystem {
  readonly id: string;
  readonly kind: 'geographic' | 'geocentric' | 'projected' | 'local' | 'unknown';
  readonly axisOrder: AxisOrder;
  readonly units: readonly EarthUnit[];
  readonly datum?: string;
  readonly description?: string;
}
export interface EarthCoordinate {
  readonly values: readonly number[];
  readonly crs: EarthCoordinateReferenceSystem;
}
export interface EarthGeographicCoordinate {
  readonly longitude: number;
  readonly latitude: number;
  readonly height?: number;
  readonly angularUnit: 'radian' | 'degree';
  readonly heightUnit?: EarthUnit;
}
export interface EarthCartesianCoordinate {
  readonly x: number; readonly y: number; readonly z?: number;
  readonly linearUnit: EarthUnit;
  readonly crs: EarthCoordinateReferenceSystem;
}

export interface EarthEllipsoid {
  readonly id: string;
  readonly semiMajorAxis: number;
  readonly inverseFlattening: number;
  readonly linearUnit: EarthUnit;
}
export interface EarthTransformOptions {
  readonly tolerance?: number;
  readonly toleranceUnit?: EarthUnit;
  readonly signal?: AbortSignal;
}
export interface EarthCoordinateTransform {
  readonly source: EarthCoordinateReferenceSystem;
  readonly target: EarthCoordinateReferenceSystem;
  transform(coordinate: EarthCoordinate, options?: EarthTransformOptions): EarthCoordinate;
  transformMany(coordinates: Iterable<EarthCoordinate>, options?: EarthTransformOptions): EarthCoordinate[];
}
export interface EarthProjection {
  readonly id: string;
  readonly source: EarthCoordinateReferenceSystem;
  readonly target: EarthCoordinateReferenceSystem;
  readonly hasInverse: boolean;
  forward(coordinate: EarthGeographicCoordinate): EarthCartesianCoordinate;
  inverse(coordinate: EarthCartesianCoordinate): EarthGeographicCoordinate;
  contains(coordinate: EarthGeographicCoordinate): boolean;
}

export type EarthGeometry =
  | EarthPointGeometry | EarthMultiPointGeometry
  | EarthLineStringGeometry | EarthMultiLineStringGeometry
  | EarthPolygonGeometry | EarthMultiPolygonGeometry
  | EarthGeometryCollection;
export interface EarthGeometryBase {
  readonly type: string;
  readonly crs: EarthCoordinateReferenceSystem;
  readonly dimension: CoordinateDimension;
}
export interface EarthPointGeometry extends EarthGeometryBase {
  readonly type: 'Point'; readonly coordinates: EarthCoordinate;
}
export interface EarthMultiPointGeometry extends EarthGeometryBase {
  readonly type: 'MultiPoint'; readonly coordinates: readonly EarthCoordinate[];
}
export interface EarthLineStringGeometry extends EarthGeometryBase {
  readonly type: 'LineString'; readonly coordinates: readonly EarthCoordinate[];
}
export interface EarthMultiLineStringGeometry extends EarthGeometryBase {
  readonly type: 'MultiLineString'; readonly coordinates: readonly (readonly EarthCoordinate[])[];
}
export interface EarthPolygonGeometry extends EarthGeometryBase {
  readonly type: 'Polygon'; readonly rings: readonly (readonly EarthCoordinate[])[];
}
export interface EarthMultiPolygonGeometry extends EarthGeometryBase {
  readonly type: 'MultiPolygon';
  readonly polygons: readonly (readonly (readonly EarthCoordinate[])[])[];
}
export interface EarthGeometryCollection extends EarthGeometryBase {
  readonly type: 'GeometryCollection'; readonly geometries: readonly EarthGeometry[];
}
export interface EarthGeometryValidation {
  readonly valid: boolean;
  readonly errors: readonly EarthErrorDetails[];
  readonly warnings: readonly EarthErrorDetails[];
}

export interface EarthDiscretizeOptions {
  readonly maxError: number;
  readonly errorUnit: EarthUnit;
  readonly maxSegmentLength?: number;
  readonly maxDepth?: number;
  readonly maxVertices?: number;
  readonly splitDiscontinuities?: boolean;
  readonly signal?: AbortSignal;
}
export interface EarthDiscretizedPath {
  readonly coordinates: readonly EarthCoordinate[];
  readonly segmentOffsets: Uint32Array;
  readonly maximumEstimatedError: number;
  readonly complete: boolean;
}
export interface EarthDiscretizer {
  line(line: EarthLineStringGeometry, options: EarthDiscretizeOptions): EarthDiscretizedPath;
  ring(ring: readonly EarthCoordinate[], crs: EarthCoordinateReferenceSystem,
    options: EarthDiscretizeOptions): EarthDiscretizedPath;
}

export interface EarthMeshAttribute {
  readonly name: string;
  readonly components: 1 | 2 | 3 | 4;
  readonly data: EarthNumericView;
}
export interface EarthMesh {
  readonly positions: EarthNumericView;
  readonly indices: Uint16Array | Uint32Array;
  readonly attributes: Readonly<Record<string, EarthMeshAttribute>>;
  readonly bounds: EarthBounds3D;
  readonly vertexCount: number;
  readonly triangleCount: number;
}
export interface EarthTessellateOptions {
  readonly includeBoundary?: boolean;
  readonly allowDegenerate?: boolean;
  readonly signal?: AbortSignal;
}
export interface EarthTessellator {
  polygon(polygon: EarthPolygonGeometry, options?: EarthTessellateOptions): EarthMesh;
}

export interface EarthSpatialQuery {
  readonly bounds?: EarthExtent2D | EarthBounds3D;
  readonly point?: EarthCoordinate;
  readonly limit?: number;
  readonly signal?: AbortSignal;
}
export interface EarthSpatialHit<T = unknown> {
  readonly id: string;
  readonly value: T;
  readonly distance?: number;
}
export interface EarthSpatialIndex<T = unknown> {
  readonly size: number;
  insert(id: string, value: T, bounds: EarthExtent2D | EarthBounds3D): void;
  remove(id: string): boolean;
  search(query: EarthSpatialQuery): readonly EarthSpatialHit<T>[];
  clear(): void;
}

export interface EarthViewport {
  readonly width: number; readonly height: number;
  readonly pixelRatio: number;
}
export interface EarthCamera {
  readonly position: EarthCartesianCoordinate;
  readonly target: EarthCartesianCoordinate;
  readonly up: EarthVec3;
  readonly projection: 'perspective' | 'orthographic';
}
export interface EarthSceneLayer {
  readonly id: string;
  readonly visible: boolean;
  readonly order: number;
  readonly opacity: number;
}
export interface EarthScene {
  readonly layers: readonly EarthSceneLayer[];
  addLayer(layer: EarthSceneLayer): void;
  removeLayer(id: string): boolean;
  getLayer(id: string): EarthSceneLayer | undefined;
}

export interface EarthRenderResource {
  readonly id: string;
  readonly kind: string;
  readonly disposed: boolean;
  dispose(): void;
}
export interface EarthRenderFrame {
  readonly viewport: EarthViewport;
  readonly camera: EarthCamera;
  readonly scene: EarthScene;
}
export interface EarthRenderProvider {
  readonly kind: EarthBackendKind;
  readonly supported: boolean;
  createResource(descriptor: Readonly<Record<string, unknown>>): EarthRenderResource;
  render(frame: EarthRenderFrame, options?: { signal?: AbortSignal }): Promise<void>;
  dispose(): void;
}
export interface EarthBackendRuntimeSupport {
  readonly javascript: true;
  readonly wasmRuntime: boolean;
  readonly webgpuRuntime: boolean;
}
export interface EarthBackendAvailability {
  readonly kind: EarthBackendKind;
  readonly runtimeSupported: boolean;
  readonly providerRegistered: boolean;
  readonly available: boolean;
  readonly reason?: string;
}
export interface EarthRuntime {
  inspect(): EarthBackendRuntimeSupport;
  listBackends(): readonly EarthBackendAvailability[];
  resolve(preference?: EarthBackendPreference): EarthRenderProvider;
  register(provider: EarthRenderProvider): () => void;
}

export interface EarthElevationSample {
  readonly elevation: number | null;
  readonly unit: EarthUnit;
  readonly verticalReference: string;
  readonly available: boolean;
}
export interface EarthTerrainSampler {
  sample(position: EarthGeographicCoordinate, options?: { signal?: AbortSignal }): Promise<EarthElevationSample>;
}
export interface EarthTileAddress {
  readonly scheme: string;
  readonly level: number;
  readonly x: number;
  readonly y: number;
}
export interface EarthDataSource<T = unknown> {
  readonly id: string;
  readonly state: 'idle' | 'loading' | 'ready' | 'failed' | 'disposed';
  load(options?: { signal?: AbortSignal }): Promise<T>;
  dispose(): void;
}
export interface EarthFormatReader<T = unknown> {
  readonly format: string;
  canRead(input: Uint8Array, mediaType?: string): boolean;
  read(input: Uint8Array, options?: { signal?: AbortSignal }): Promise<T>;
}

export interface EarthCoreComponent {
  validateCoordinate(coordinate: EarthCoordinate): void;
}
export interface EarthGeodesyComponent {
  createTransform(source: EarthCoordinateReferenceSystem, target: EarthCoordinateReferenceSystem): EarthCoordinateTransform;
  createProjection(id: string, options?: Readonly<Record<string, unknown>>): EarthProjection;
  readonly ellipsoids: Readonly<Record<string, EarthEllipsoid>>;
}
export interface EarthGeometryComponent {
  validate(geometry: EarthGeometry): EarthGeometryValidation;
}
export interface EarthComponentSet {
  readonly core: EarthCoreComponent;
  readonly geodesy: EarthGeodesyComponent;
  readonly geometry: EarthGeometryComponent;
  readonly discretize: EarthDiscretizer;
  readonly tessellate: EarthTessellator;
  readonly spatial: EarthSpatialIndexFactory;
  readonly runtime: EarthRuntime;
}
export interface EarthSpatialIndexFactory {
  create<T = unknown>(options?: Readonly<Record<string, unknown>>): EarthSpatialIndex<T>;
}
