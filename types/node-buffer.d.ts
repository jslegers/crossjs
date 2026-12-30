export type BufferEncoding = 'utf8' | 'utf-8' | 'hex' | 'base64' | 'base64url' | 'ascii' | 'latin1' | 'binary' | 'ucs2' | 'ucs-2' | 'utf16le';
export interface Buffer extends Uint8Array {
  readonly parent: ArrayBufferLike; readonly offset: number;
  toString(encoding?: BufferEncoding, start?: number, end?: number): string;
  toLocaleString(encoding?: BufferEncoding, start?: number, end?: number): string;
  write(string: string, offset?: number, length?: number, encoding?: BufferEncoding): number;
  write(string: string, encoding?: BufferEncoding): number;
  equals(other: Uint8Array): boolean;
  compare(target: Uint8Array, targetStart?: number, targetEnd?: number, sourceStart?: number, sourceEnd?: number): number;
  copy(target: Uint8Array, targetStart?: number, sourceStart?: number, sourceEnd?: number): number;
  fill(value: string | number | Uint8Array, offset?: number, end?: number, encoding?: BufferEncoding): this;
  indexOf(value: string | number | Uint8Array, byteOffset?: number, encoding?: BufferEncoding): number;
  lastIndexOf(value: string | number | Uint8Array, byteOffset?: number, encoding?: BufferEncoding): number;
  includes(value: string | number | Uint8Array, byteOffset?: number, encoding?: BufferEncoding): boolean;
  inspect(): string; toJSON(): { type: 'Buffer'; data: number[] };
  swap16(): this; swap32(): this; swap64(): this;
  readUInt8(offset?: number): number; readUint8(offset?: number): number; readInt8(offset?: number): number;
  readUInt16LE(offset?: number): number; readUInt16BE(offset?: number): number; readUint16LE(offset?: number): number; readUint16BE(offset?: number): number;
  readInt16LE(offset?: number): number; readInt16BE(offset?: number): number;
  readUInt32LE(offset?: number): number; readUInt32BE(offset?: number): number; readUint32LE(offset?: number): number; readUint32BE(offset?: number): number;
  readInt32LE(offset?: number): number; readInt32BE(offset?: number): number;
  writeUInt8(value: number, offset?: number): number; writeUint8(value: number, offset?: number): number; writeInt8(value: number, offset?: number): number;
  writeUInt16LE(value: number, offset?: number): number; writeUInt16BE(value: number, offset?: number): number; writeUint16LE(value: number, offset?: number): number; writeUint16BE(value: number, offset?: number): number;
  writeInt16LE(value: number, offset?: number): number; writeInt16BE(value: number, offset?: number): number;
  writeUInt32LE(value: number, offset?: number): number; writeUInt32BE(value: number, offset?: number): number; writeUint32LE(value: number, offset?: number): number; writeUint32BE(value: number, offset?: number): number;
  writeInt32LE(value: number, offset?: number): number; writeInt32BE(value: number, offset?: number): number;
  readFloatLE(offset?: number): number; readFloatBE(offset?: number): number; readDoubleLE(offset?: number): number; readDoubleBE(offset?: number): number;
  writeFloatLE(value: number, offset?: number): number; writeFloatBE(value: number, offset?: number): number; writeDoubleLE(value: number, offset?: number): number; writeDoubleBE(value: number, offset?: number): number;
  readUIntLE(offset: number, byteLength: number): number; readUIntBE(offset: number, byteLength: number): number; readIntLE(offset: number, byteLength: number): number; readIntBE(offset: number, byteLength: number): number;
  writeUIntLE(value: number, offset: number, byteLength: number): number; writeUIntBE(value: number, offset: number, byteLength: number): number; writeIntLE(value: number, offset: number, byteLength: number): number; writeIntBE(value: number, offset: number, byteLength: number): number;
  readBigUInt64LE(offset?: number): bigint; readBigUInt64BE(offset?: number): bigint; readBigInt64LE(offset?: number): bigint; readBigInt64BE(offset?: number): bigint;
  writeBigUInt64LE(value: bigint, offset?: number): number; writeBigUInt64BE(value: bigint, offset?: number): number; writeBigInt64LE(value: bigint, offset?: number): number; writeBigInt64BE(value: bigint, offset?: number): number;
}
export interface BufferConstants { MAX_LENGTH: number; MAX_STRING_LENGTH: number; }
export declare class BufferCompat extends Uint8Array {
  static readonly poolSize: number; static readonly constants: BufferConstants; static readonly kMaxLength: number; static readonly kStringMaxLength: number; static readonly INSPECT_MAX_BYTES: number;
  static from(value: string, encoding?: BufferEncoding): Buffer;
  static from(value: ArrayBufferLike, byteOffset?: number, length?: number): Buffer;
  static from(value: ArrayLike<number> | Uint8Array | { type: 'Buffer'; data: number[] }): Buffer;
  static alloc(size: number, fill?: string | number | Uint8Array, encoding?: BufferEncoding): Buffer;
  static allocUnsafe(size: number): Buffer; static allocUnsafeSlow(size: number): Buffer;
  static isBuffer(value: unknown): value is Buffer; static isEncoding(encoding: string): boolean;
  static byteLength(value: string | ArrayBufferView | ArrayBufferLike | ArrayLike<number>, encoding?: BufferEncoding): number;
  static compare(a: Uint8Array, b: Uint8Array): number; static concat(list: readonly Uint8Array[], totalLength?: number): Buffer;
  static copyBytesFrom(view: ArrayBufferView, offset?: number, length?: number): Buffer;
  static transcode(source: Uint8Array, fromEncoding: BufferEncoding, toEncoding: BufferEncoding): Buffer;
}
export declare const Buffer: typeof BufferCompat;
export declare const SlowBuffer: (size: number) => Buffer;
export declare const constants: BufferConstants;
export declare const INSPECT_MAX_BYTES: number;
export declare const kMaxLength: number;
export declare const kStringMaxLength: number;
export declare function transcode(source: Uint8Array, fromEncoding: BufferEncoding, toEncoding: BufferEncoding): Buffer;
export declare function isUtf8(input: Uint8Array): boolean;
export declare function isAscii(input: Uint8Array): boolean;
export { BufferCompat as default };
