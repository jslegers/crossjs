import type { EarthImplicitTilingDescriptor, EarthImplicitTileAddress, EarthSubtreeAvailability, EarthSubtreeDescriptor, EarthImplicitTileSource } from './implicit-tiling-contracts.js';

const tiling: EarthImplicitTilingDescriptor = {
  subdivisionScheme: 'quadtree', subtreeLevels: 4, availableLevels: 16,
  subtreeUriTemplate: 'subtrees/{level}/{x}/{y}.subtree',
  contentUriTemplates: ['content/{level}/{x}/{y}.glb']
};
const address: EarthImplicitTileAddress = { subdivisionScheme: 'quadtree', level: 2, x: 3, y: 1 };
const availability: EarthSubtreeAvailability = { kind: 'bitstream', bytes: new Uint8Array([0b00000101]), bitOffset: 0, bitLength: 3 };
declare const source: EarthImplicitTileSource;
async function readSubtree() { return source.getSubtree(address); }
async function readChildren() { return source.getChildren(address); }
// @ts-expect-error Quadtree addresses do not require a z coordinate.
const badAddress: EarthImplicitTileAddress = { subdivisionScheme: 'quadtree', level: 0, x: 0, y: 0, z: 0 };
void [tiling, availability, readSubtree, readChildren, badAddress];
