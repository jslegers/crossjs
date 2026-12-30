/// <reference types="node" />
export declare const isNative: boolean;
export declare const webcrypto: Crypto | undefined;
export declare const subtle: SubtleCrypto | null;
export declare function getCrypto(): Crypto | null;
export declare function randomBytes(size: number): Uint8Array;
export declare function randomBytes(size: number, callback: (error: Error | null, bytes: Uint8Array) => void): void;
export declare function randomFillSync<T extends ArrayBufferView>(buffer: T, offset?: number, size?: number): T;
export declare function randomUUID(options?: { disableEntropyCache?: boolean }): string;
export declare function timingSafeEqual(a: ArrayBufferView, b: ArrayBufferView): boolean;
export declare function getRandomValues<T extends ArrayBufferView>(view: T): T;
declare const cryptoCompat: Record<string, any>;
export default cryptoCompat;
