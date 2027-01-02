/**
 * Renderer-neutral 3D Tiles metadata and feature identity boundary.
 * Property-table decoding and content-format feature-ID extraction remain adapter responsibilities.
 */
import type { EarthMetadataEntity, EarthFeatureIdentity, EarthFeatureReference } from './scene-terrain-contracts.js';
import type { EarthSceneTileContentId } from './scene-terrain-contracts.js';

export interface Earth3DTilesMetadataContext {
  readonly schema?: Readonly<Record<string, unknown>>;
  readonly schemaUri?: string;
  readonly metadata?: EarthMetadataEntity;
  readonly groups: readonly EarthMetadataEntity[];
}
export interface EarthFeatureIdSetDescriptor {
  readonly id: string;
  readonly contentId: EarthSceneTileContentId;
  readonly source: 'attribute' | 'texture' | 'property-table' | 'legacy-batch-table';
  readonly propertyTable?: number;
  readonly featureCount?: number;
  readonly label?: string;
}
export interface EarthFeatureMetadataRecord extends EarthFeatureReference {
  readonly properties?: Readonly<Record<string, unknown>>;
}
export interface EarthFeatureIdentityResolver {
  normalize(identity: EarthFeatureIdentity): EarthFeatureIdentity;
  resolve(contentId: EarthSceneTileContentId, featureIdSetId: string, featureId: string | number): EarthFeatureIdentity;
}
