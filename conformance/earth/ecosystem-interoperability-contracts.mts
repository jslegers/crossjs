import type {
  EarthDataCatalog, EarthDataProvider, EarthElevationSource, EarthFeature,
  EarthFeatureSource, EarthLayerDescriptor, EarthMapImageSource, EarthPointCloudSource, EarthRasterSource,
  EarthSceneTileSource, EarthServiceCatalog, EarthTileSource
} from './ecosystem-interoperability-contracts.js';
import type { EarthTerrainSource } from './scene-terrain-contracts.js';

declare const catalog: EarthDataCatalog;
declare const provider: EarthDataProvider;
declare const services: EarthServiceCatalog;
declare const features: EarthFeatureSource;
declare const raster: EarthRasterSource;
declare const mapImages: EarthMapImageSource;
declare const elevation: EarthElevationSource;
declare const terrain: EarthTerrainSource;
declare const tiles: EarthTileSource;
declare const sceneTiles: EarthSceneTileSource;
declare const pointCloud: EarthPointCloudSource;
declare const layer: EarthLayerDescriptor;

async function verifyPortableSources(): Promise<void> {
  const page = await catalog.list({ limit: 20 });
  void page.items[0];

  const description = await services.describe();
  for (const binding of description.bindings) {
    if (provider.supports(binding.kind)) {
      if (binding.kind === 'features') await provider.openFeatureSource?.(binding);
      if (binding.kind === 'raster') await provider.openRasterSource?.(binding);
      if (binding.kind === 'elevation') await provider.openElevationSource?.(binding);
      if (binding.kind === 'terrain') await provider.openTerrainSource?.(binding);
      if (binding.kind === 'tiles') await provider.openTileSource?.(binding);
      if (binding.kind === 'map-image') await provider.openMapImageSource?.(binding);
      if (binding.kind === 'scene-tiles') await provider.openSceneTileSource?.(binding);
      if (binding.kind === 'point-cloud') await provider.openPointCloudSource?.(binding);
    }
  }

  for await (const feature of features.query({ limit: 10 })) {
    const id: string | number = feature.id;
    void id;
  }
  const rasterInfo = await raster.describe();
  const mapImage = await mapImages.render({ bounds: rasterInfo.extent.bounds, width: 256, height: 256 });
  const block = await raster.read({ x: 0, y: 0, width: 1, height: 1 });
  const elevationInfo = await elevation.describe();
  const terrainInfo = await terrain.describe();
  const samples = await elevation.sample([]);
  const tile = await tiles.getTile({ matrixSetId: 'world', matrixId: '0', column: 0, row: 0 });
  const sceneChildren = await sceneTiles.getChildren(sceneTiles.root.id);
  const sceneContent = await sceneTiles.getContent(sceneTiles.root.id);
  const pointCloudInfo = await pointCloud.describe();
  for await (const chunk of pointCloud.query({ limit: 100 })) void chunk.pointCount;
  void [rasterInfo, block, mapImage, elevationInfo, samples, tile, sceneChildren, sceneContent, pointCloudInfo, terrainInfo, layer.content];
}

declare const feature: EarthFeature;
void feature;
void verifyPortableSources;

const invalidLayer: EarthLayerDescriptor = {
  id: layer.id,
  title: layer.title,
  visibleByDefault: layer.visibleByDefault,
  content: layer.content,
  // @ts-expect-error opacity belongs to layer state, not its descriptor
  opacity: 0.5
};
void invalidLayer;
