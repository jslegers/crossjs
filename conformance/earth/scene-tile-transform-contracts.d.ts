/**
 * OGC 3D Tiles transform extension for the renderer-neutral Earth scene contract.
 * Matrices are retained in source form; composition is a separate operation.
 */
export type EarthSceneTileMatrix4 = readonly [
  number, number, number, number,
  number, number, number, number,
  number, number, number, number,
  number, number, number, number
];
export interface EarthSceneTileTransform {
  /** OGC 3D Tiles uses column-major 4x4 matrices. */
  readonly matrix: EarthSceneTileMatrix4;
  readonly layout: 'column-major';
  /** Root transforms are tileset-relative; child transforms are parent-relative. */
  readonly relativeTo: 'tileset' | 'parent';
}
export interface EarthSceneTileTransformChain {
  readonly tileId: string;
  readonly local: EarthSceneTileTransform;
  /** Parent-world multiplied by local transform, in column-major representation. */
  readonly worldMatrix: EarthSceneTileMatrix4;
}
