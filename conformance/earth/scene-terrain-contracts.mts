import type {
  EarthCameraPose, EarthMapToScreenResult, EarthSceneModel, EarthSceneOperation,
  EarthScreenPoint, EarthTerrainSource, EarthViewState, EarthViewTransform
} from './scene-terrain-contracts.js';

declare const view: EarthViewState;
declare const transform: EarthViewTransform;
declare const scene: EarthSceneModel;
declare const terrain: EarthTerrainSource;
declare const camera: EarthCameraPose;
declare const operations: readonly EarthSceneOperation[];
declare const screen: EarthScreenPoint;

const projected: EarthMapToScreenResult = transform.mapToScreen(camera.position, 'css-pixel');
const inverse = transform.screenToMap(screen, view.crs);
const snapshot = scene.apply(operations);
const current = scene.snapshot();
async function readTerrain(): Promise<void> {
  const descriptor = await terrain.describe();
  const tile = descriptor.tileMatrixSet.matrices[0];
  if (tile) await terrain.getTile({ matrixSetId: descriptor.tileMatrixSet.id, matrixId: tile.id, column: 0, row: 0 });
}
void [projected, inverse, snapshot, current, readTerrain];
