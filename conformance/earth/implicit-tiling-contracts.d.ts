/**
 * OGC 3D Tiles implicit tiling extension.
 * Availability is represented without prescribing a renderer or binary decoder.
 */
export type EarthImplicitSubdivisionScheme = 'quadtree' | 'octree';
export interface EarthImplicitTilingDescriptor {
  readonly subdivisionScheme: EarthImplicitSubdivisionScheme;
  readonly subtreeLevels: number;
  readonly availableLevels: number;
  readonly subtreeUriTemplate: string;
  readonly contentUriTemplates: readonly string[];
}
export type EarthImplicitTileAddress =
  | { readonly subdivisionScheme: 'quadtree'; readonly level: number; readonly x: number; readonly y: number }
  | { readonly subdivisionScheme: 'octree'; readonly level: number; readonly x: number; readonly y: number; readonly z: number };
export type EarthSubtreeAvailability =
  | { readonly kind: 'constant'; readonly available: boolean }
  | { readonly kind: 'bitstream'; readonly bytes: Uint8Array; readonly bitOffset: number; readonly bitLength: number };
export interface EarthSubtreeDescriptor {
  readonly address: EarthImplicitTileAddress;
  readonly tileAvailability: EarthSubtreeAvailability;
  readonly contentAvailability: readonly EarthSubtreeAvailability[];
  readonly childSubtreeAvailability: EarthSubtreeAvailability;
  readonly propertyTables?: readonly unknown[];
  readonly tileMetadata?: number;
  readonly contentMetadata?: readonly (number | null)[];
  readonly subtreeMetadata?: import('./scene-terrain-contracts.js').EarthMetadataEntity;
}
export interface EarthImplicitTileSource {
  getSubtree(address: EarthImplicitTileAddress, options?: { readonly signal?: AbortSignal }): Promise<EarthSubtreeDescriptor | undefined>;
  getTile(address: EarthImplicitTileAddress, options?: { readonly signal?: AbortSignal }): Promise<import('./scene-terrain-contracts.js').EarthSceneTileDescriptor | undefined>;
  getChildren(address: EarthImplicitTileAddress, options?: { readonly signal?: AbortSignal }): Promise<readonly import('./scene-terrain-contracts.js').EarthSceneTileDescriptor[]>;
  getContent(address: EarthImplicitTileAddress, contentIndex: number, options?: { readonly signal?: AbortSignal }): Promise<import('./scene-terrain-contracts.js').EarthSceneTilePayload | undefined>;
}
