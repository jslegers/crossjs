/** Design-only Earth tessellation contract; not a published API. */
import type { EarthCRSDefinition } from './core-geodesy-contracts.js';
import type { EarthGeometry, EarthPolygon, EarthMultiPolygon } from './geometry-contracts.js';
export type EarthMeshPositionArray = Float32Array | Float64Array;
export type EarthMeshIndexArray = Uint16Array | Uint32Array;
export type EarthMeshScalarArray = Int8Array | Uint8Array | Uint8ClampedArray | Int16Array | Uint16Array | Int32Array | Uint32Array | Float32Array | Float64Array;
export type EarthMeshSemantic = 'position' | 'normal' | 'uv' | 'color' | 'featureId' | 'custom';
export interface EarthMeshAttribute {
  readonly semantic: EarthMeshSemantic;
  readonly name: string;
  readonly data: EarthMeshScalarArray;
  readonly itemSize: number;
  readonly normalized: boolean;
  readonly byteOffset: number;
  readonly byteStride: number;
}
export interface EarthMesh {
  readonly crs: EarthCRSDefinition;
  readonly dimension: 2 | 3;
  readonly attributes: readonly EarthMeshAttribute[];
  readonly indices: EarthMeshIndexArray;
  readonly primitive: 'triangles';
  readonly vertexCount: number;
  readonly triangleCount: number;
  readonly bounds?: { readonly minimum: readonly number[]; readonly maximum: readonly number[] };
}
export type EarthTessellationFailureCode = 'EARTH_INVALID_GEOMETRY' | 'EARTH_UNSUPPORTED_GEOMETRY' | 'EARTH_TOPOLOGY_FAILURE' | 'EARTH_NUMERICAL_FAILURE' | 'EARTH_VERTEX_LIMIT' | 'EARTH_INDEX_LIMIT' | 'EARTH_CANCELLED';
export type EarthTessellationWarningCode = 'EARTH_DEGENERATE_IGNORED' | 'EARTH_DUPLICATE_VERTEX_REMOVED' | 'EARTH_PRECISION_REDUCED';
export interface EarthTessellationWarning {
  readonly code: EarthTessellationWarningCode;
  readonly message: string;
  readonly geometryPath?: readonly (string | number)[];
}
export interface EarthTessellationOptions {
  readonly outputDimension?: 2 | 3;
  readonly positionPrecision?: 'float32' | 'float64';
  readonly indexType?: 'auto' | 'uint16' | 'uint32';
  readonly winding?: 'preserve' | 'counter-clockwise';
  readonly fillRule?: 'nonzero' | 'even-odd';
  readonly degeneracy?: 'reject' | 'ignore-with-warning';
  readonly maxVertices?: number;
  readonly maxIndices?: number;
  readonly signal?: AbortSignal;
}
export type EarthTessellationResult =
  | { readonly ok: true; readonly meshes: readonly EarthMesh[]; readonly warnings: readonly EarthTessellationWarning[]; readonly sourceGeometryCount: number; readonly vertexCount: number; readonly triangleCount: number; readonly complete: true }
  | { readonly ok: false; readonly code: EarthTessellationFailureCode; readonly message: string; readonly warnings: readonly EarthTessellationWarning[]; readonly complete: false; readonly geometryPath?: readonly (string | number)[] };
export interface EarthTessellator {
  tessellatePolygon(geometry: EarthPolygon, options?: EarthTessellationOptions): EarthTessellationResult;
  tessellateMultiPolygon(geometry: EarthMultiPolygon, options?: EarthTessellationOptions): EarthTessellationResult;
  tessellate(geometry: EarthGeometry, options?: EarthTessellationOptions): EarthTessellationResult;
}
