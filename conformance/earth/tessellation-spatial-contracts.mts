import type { EarthCRSDefinition } from './core-geodesy-contracts.js';
import type { EarthPolygon } from './geometry-contracts.js';
import type {
  EarthMesh, EarthTessellationOptions, EarthTessellationResult
} from './tessellation-contracts.js';
import type {
  EarthSpatialItem, EarthSpatialQuery, EarthSpatialQueryResult
} from './spatial-contracts.js';

declare const crs: EarthCRSDefinition;
declare const polygon: EarthPolygon;

const tessellationOptions: EarthTessellationOptions = {
  outputDimension: 2,
  positionPrecision: 'float64',
  indexType: 'auto',
  winding: 'preserve',
  fillRule: 'even-odd',
  degeneracy: 'ignore-with-warning'
};
const mesh: EarthMesh = {
  crs,
  dimension: 2,
  attributes: [{
    semantic: 'position',
    name: 'position',
    data: new Float64Array([0, 0, 1, 0, 0, 1]),
    itemSize: 2,
    normalized: false,
    byteOffset: 0,
    byteStride: 0
  }],
  indices: new Uint16Array([0, 1, 2]),
  primitive: 'triangles',
  vertexCount: 3,
  triangleCount: 1
};
const tessellated: EarthTessellationResult = {
  ok: true,
  meshes: [mesh],
  warnings: [],
  sourceGeometryCount: 1,
  vertexCount: 3,
  triangleCount: 1,
  complete: true
};

const item: EarthSpatialItem = {
  id: 'feature-1',
  geometry: polygon,
  bounds: {
    minimum: [0, 0],
    maximum: [1, 1],
    crs
  }
};
const boundsQuery: EarthSpatialQuery = {
  kind: 'bounds',
  crs,
  bounds: { minimum: [0, 0], maximum: [2, 2], crs },
  relation: 'intersects'
};
const nearestQuery: EarthSpatialQuery = {
  kind: 'nearest',
  crs,
  geometry: polygon,
  count: 5,
  measurement: { kind: 'planar', unit: 'metre' }
};
const queryResult: EarthSpatialQueryResult = {
  matches: [{ item, distance: 12.5 }],
  snapshotVersion: 4,
  complete: true,
  truncated: false
};

const invalidBroadPhase: EarthSpatialQuery = {
  kind: 'geometry',
  crs,
  geometry: polygon,
  // @ts-expect-error Disjoint is not a conservative broad-phase relation.
  relation: 'disjoint',
  precision: 'broad-phase'
};

const invalidMesh: EarthMesh = {
  ...mesh,
  // @ts-expect-error Triangle meshes use an explicit supported index array.
  indices: new Float32Array([0, 1, 2])
};

void tessellationOptions;
void tessellated;
void boundsQuery;
void nearestQuery;
void queryResult;
void invalidBroadPhase;
void invalidMesh;
