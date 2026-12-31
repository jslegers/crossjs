export interface ZipEntry {
  readonly name: string;
  readonly method: 'STORE' | 'DEFLATE';
  readonly crc32: number;
  readonly compressedSize: number;
  readonly uncompressedSize: number;
  readonly directory: boolean;
  extract(options?: { maxBytes?: number }): Promise<Uint8Array>;
}
export interface ZipArchive {
  readonly entries: ZipEntry[];
  readonly comment: string;
  extract(name: string, options?: { maxBytes?: number }): Promise<Uint8Array>;
}
export declare function crc32(input: ArrayBuffer | ArrayBufferView): number;
export declare function createZip(entries: Record<string, ArrayBuffer | ArrayBufferView | string> | Array<{ name: string; data: ArrayBuffer | ArrayBufferView | string; compression?: 'STORE' | 'DEFLATE'; directory?: boolean }>, options?: { compression?: 'STORE' | 'DEFLATE'; comment?: string; zlib?: Record<string, unknown> }): Promise<Uint8Array>;
export declare function readZip(input: ArrayBuffer | ArrayBufferView, options?: { maxEntries?: number; maxEntryBytes?: number; checkCRC?: boolean }): ZipArchive;
export declare function decompressBzip2(input: ArrayBuffer | ArrayBufferView, options?: { checkCRC?: boolean; maxBytes?: number }): Uint8Array;

export * from './util.d.ts';

/** Cesium-compatible glTF parsing and transformation utilities. */
export declare const gltf: typeof import('../src/util/io/gltf/index');
