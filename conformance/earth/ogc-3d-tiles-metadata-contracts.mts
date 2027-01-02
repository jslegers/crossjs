import type {
  Earth3DTilesMetadataContext, EarthFeatureIdSetDescriptor,
  EarthFeatureMetadataRecord, EarthFeatureIdentityResolver
} from './ogc-3d-tiles-metadata-contracts.js';
import type { EarthSceneTileContentId, EarthFeatureIdentity } from './scene-terrain-contracts.js';

declare const contentId: EarthSceneTileContentId;
const metadata: Earth3DTilesMetadataContext = {
  schema: { id: 'buildings', classes: { building: { properties: {} } } },
  metadata: { classId: 'building', properties: { city: 'Ghent' } },
  groups: [{ classId: 'building', properties: { use: 'residential' } }]
};
const featureSet: EarthFeatureIdSetDescriptor = {
  id: 'building-feature-ids', contentId, source: 'property-table', propertyTable: 0, featureCount: 12
};
const feature: EarthFeatureMetadataRecord = {
  identity: { contentId, featureIdSetId: featureSet.id, featureId: 7 },
  properties: { height: 18.5 }
};
declare const resolver: EarthFeatureIdentityResolver;
const identity = resolver.resolve(contentId, featureSet.id, 7);
// @ts-expect-error feature identity requires a stable content-local set identifier
const invalid: EarthFeatureIdentity = { contentId, featureId: 7 };
void [metadata, featureSet, feature, identity, invalid];
