import type {
  EarthCameraPose, EarthMapToScreenResult, EarthSceneModel, EarthSceneOperation,
  EarthScreenPoint, EarthTerrainSource, EarthViewState, EarthViewTransform,
  EarthSceneTileDescriptor, EarthSceneTileSource, EarthSceneTilePayload, EarthSpatialVolume
} from './scene-terrain-contracts.js';
import type { EarthLayerDescriptor } from './ecosystem-interoperability-contracts.js';

declare const view: EarthViewState;
declare const transform: EarthViewTransform;
declare const scene: EarthSceneModel;
declare const terrain: EarthTerrainSource;
declare const camera: EarthCameraPose;
declare const operations: readonly EarthSceneOperation[];
declare const screen: EarthScreenPoint;
declare const tileDescriptor: EarthSceneTileDescriptor;
declare const tileSource: EarthSceneTileSource;
declare const tilePayload: EarthSceneTilePayload;
declare const volume: EarthSpatialVolume;

const projected: EarthMapToScreenResult = transform.mapToScreen(camera.position, 'css-pixel');
const inverse = transform.screenToMap(screen, view.crs);
const snapshot = scene.apply(operations);
const current = scene.snapshot();
async function readTerrain(): Promise<void> {
  const descriptor = await terrain.describe();
  const tile = descriptor.tileMatrixSet.matrices[0];
  if (tile) await terrain.getTile({ matrixSetId: descriptor.tileMatrixSet.id, matrixId: tile.id, column: 0, row: 0 });
}
async function readSceneTiles(): Promise<void> {
  const root = await tileSource.getRoot();
  const children = await tileSource.getChildren(root.id);
  for (const child of children) {
    for (const content of child.contents) {
      await tileSource.getContent(child.id, content.id);
    }
  }
}
void [projected, inverse, snapshot, current, readTerrain, readSceneTiles, tileDescriptor, tilePayload, volume];

declare const layerDescriptor: EarthLayerDescriptor;
// @ts-expect-error view mode is a closed portable contract
const invalidMode: EarthViewState['mode'] = '4d';
// @ts-expect-error scene layer identity comes from its descriptor
const invalidAdd: EarthSceneOperation = { kind: 'add-layer', descriptor: layerDescriptor, state: { id: 'other' } };
void [invalidMode, invalidAdd];
