import type { Gltf1, Gltf2 } from './upstream/SchemaTypes/index.js';
import type { ComponentReader } from './upstream/Source/ComponentReader.js';
import type { ForEachElementHandler } from './upstream/Source/ForEachElementHandler.js';

export declare function addDefaults(gltf: Gltf2): Gltf2;
export declare function addPipelineExtras(gltf: Gltf1 | Gltf2): Gltf1 | Gltf2;
export declare function constructBoundingVolumeJson(
  boundingVolumeJson: Gltf2.Node.BoundingVolume,
  shapes: Gltf2.Shape[]
): { box: number[] } | { sphere: number[] } | { region: number[] };
export declare function forEachBuffer(gltf: Gltf1 | Gltf2, handler: ForEachElementHandler): unknown;
export declare function getAccessorByteStride(gltf: Gltf2, accessor: Gltf2.Accessor): number;
export declare function getComponentReader(componentType: number): ComponentReader;
export declare function getNodeTransform(nodeJson: Gltf2.Node): number[] | undefined;
export declare function numberOfComponentsForType(type: string): number;
export declare function parseGlb(glb: Uint8Array): Gltf1 | Gltf2;
export declare function removePipelineExtras(gltf: Gltf2): Gltf2;
export declare function updateVersion(gltf: Gltf1 | Gltf2): Gltf2;
export declare function usesExtension(gltf: Gltf1 | Gltf2, extension: string): boolean;

export type { Gltf1, Gltf2, ComponentReader, ForEachElementHandler };
export type * from './upstream/SchemaTypes/index.js';
