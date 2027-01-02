import type { EarthSceneTileMatrix4, EarthSceneTileTransform, EarthSceneTileTransformChain } from './scene-tile-transform-contracts.js';

const identity: EarthSceneTileMatrix4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const rootTransform: EarthSceneTileTransform = { matrix: identity, layout: 'column-major', relativeTo: 'tileset' };
const childTransform: EarthSceneTileTransform = { matrix: identity, layout: 'column-major', relativeTo: 'parent' };
const chain: EarthSceneTileTransformChain = { tileId: 'root/0', local: childTransform, worldMatrix: identity };
// @ts-expect-error OGC matrices contain exactly sixteen values.
const invalid: EarthSceneTileMatrix4 = [1, 0, 0];
void [rootTransform, childTransform, chain, invalid];
