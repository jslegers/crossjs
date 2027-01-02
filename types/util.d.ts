export declare class ArrayList<T = unknown> implements Iterable<T> {
  constructor(values?: Iterable<T>);
  add(value: T): boolean; addAll(values: Iterable<T>): boolean;
  get(index: number): T; set(index: number, value: T): T;
  remove(value: T): boolean; removeAt(index: number): T;
  contains(value: T): boolean; clear(): void; size(): number; isEmpty(): boolean;
  toArray(): T[]; iterator(): IterableIterator<T>; forEach(callback: (value: T, index: number, list: ArrayList<T>) => void, thisArg?: unknown): void;
  [Symbol.iterator](): IterableIterator<T>;
}
export declare class HashMap<K = unknown, V = unknown> extends Map<K, V> {}
export declare class HashSet<T = unknown> extends Set<T> {}
export declare class Stack<T = unknown> implements Iterable<T> {
  constructor(values?: Iterable<T>);
  push(value: T): T; pop(): T; peek(): T; empty(): boolean; isEmpty(): boolean;
  size(): number; search(value: T): number; clear(): void; toArray(): T[];
  [Symbol.iterator](): IterableIterator<T>;
}
/** Keys accepted by the built-in comparator. Keys in one collection must share a comparable domain. */
export type TreeComparableKey = string | number | bigint | boolean | Date | null | undefined;
export declare class TreeMap<K = TreeComparableKey, V = unknown> implements Iterable<[K, V]> {
  constructor(...args: [K] extends [TreeComparableKey]
    ? [comparator?: (a: K, b: K) => number]
    : [comparator: (a: K, b: K) => number]);
  readonly size: number; get(key: K): V | undefined; has(key: K): boolean;
  set(key: K, value: V): this; put(key: K, value: V): V | undefined;
  delete(key: K): boolean; clear(): void; firstKey(): K | undefined; lastKey(): K | undefined;
  lowerKey(key: K): K | undefined; floorKey(key: K): K | undefined;
  ceilingKey(key: K): K | undefined; higherKey(key: K): K | undefined;
  entries(): IterableIterator<[K, V]>; keys(): IterableIterator<K>; values(): IterableIterator<V>;
  [Symbol.iterator](): IterableIterator<[K, V]>;
}
export declare class TreeSet<T = TreeComparableKey> implements Iterable<T> {
  constructor(...args: [T] extends [TreeComparableKey]
    ? [values?: Iterable<T>, comparator?: (a: T, b: T) => number]
    : [values: Iterable<T> | undefined, comparator: (a: T, b: T) => number]);
  readonly size: number; add(value: T): this; has(value: T): boolean;
  delete(value: T): boolean; clear(): void; first(): T | undefined; last(): T | undefined;
  toArray(): T[]; values(): IterableIterator<T>; keys(): IterableIterator<T>;
  entries(): IterableIterator<[T, T]>; [Symbol.iterator](): IterableIterator<T>;
}
export declare class Arrays {
  static sort<T>(array: T[], comparator?: ((a: T, b: T) => number) | { compare(a: T, b: T): number }): T[];
  static sort<T>(array: T[], fromIndex: number, comparator?: ((a: T, b: T) => number) | { compare(a: T, b: T): number }): T[];
  static sort<T>(array: T[], fromIndex: number, toIndex: number, comparator?: ((a: T, b: T) => number) | { compare(a: T, b: T): number }): T[];
  static asList<T>(values: Iterable<T>): ArrayList<T>;
}

export declare class CrossJSError extends Error { static code: string; readonly code: string; constructor(message?: string, options?: ErrorOptions); toJSON(): {name:string;code:string;message:string}; }
export declare class InvalidArgumentError extends CrossJSError { static code: string; }
export declare class OutOfBoundsError extends CrossJSError { static code: string; }
export declare class NotFoundError extends CrossJSError { static code: string; }
export declare class NotImplementedError extends CrossJSError { static code: string; }
export declare class ParseError extends CrossJSError { static code: string; }
export declare class TimeoutError extends CrossJSError { static code: string; }
export declare class CancelError extends CrossJSError { static code: string; }
export declare class RequestError extends CrossJSError { static code: string; readonly status?: number; readonly url?: string; constructor(message?:string, options?:{status?:number;url?:string;cause?:unknown}); }
export declare function isCrossJSError(value:unknown): value is CrossJSError;
export declare function ensure(condition:unknown,message:string,ErrorClass?:typeof CrossJSError):void;
export declare class LRUCache<K=unknown,V=unknown> implements Iterable<[K,V]> {
  constructor(maxSize:number, options?:{onEvict?:(key:K,value:V)=>void});
  readonly maxSize:number; readonly size:number; has(key:K):boolean; peek(key:K):V|undefined; get(key:K):V|undefined;
  set(key:K,value:V):this; delete(key:K):boolean; clear():void;
  keys():IterableIterator<K>; values():IterableIterator<V>; entries():IterableIterator<[K,V]>; [Symbol.iterator]():IterableIterator<[K,V]>;
}
export declare function deferred<T=unknown>():Deferred<T>;
export interface CancelableFunction<T extends (...args:any[])=>any> { (...args:Parameters<T>):void; cancel():void; pending():boolean; }
export declare function debounce<T extends (...args:any[])=>any>(fn:T,wait?:number):CancelableFunction<T>;
export type PromiseSettlement<T> = { status:'fulfilled'; value:T } | { status:'rejected'; reason:unknown };
export interface Deferred<T> { promise:Promise<T>; resolve(value:T|PromiseLike<T>):void; reject(reason?:unknown):void; readonly settled:boolean; }
export declare function when<T>(value: T | PromiseLike<T>): Promise<Awaited<T>>;
export declare function when<T, U>(
  value: T | PromiseLike<T>,
  fulfilled: (value: Awaited<T>) => U | PromiseLike<U>
): Promise<Awaited<U>>;
export declare function when<T, U, V>(
  value: T | PromiseLike<T>,
  fulfilled: (value: Awaited<T>) => U | PromiseLike<U>,
  rejected: (reason: unknown) => V | PromiseLike<V>
): Promise<Awaited<U> | Awaited<V>>;
export declare function when<T, V>(
  value: T | PromiseLike<T>,
  fulfilled: undefined,
  rejected: (reason: unknown) => V | PromiseLike<V>
): Promise<Awaited<T> | Awaited<V>>;
export declare namespace when {
  function resolve<T>(value:T|PromiseLike<T>):Promise<Awaited<T>>;
  function reject(reason?:unknown):Promise<never>;
  function all<T>(values:Iterable<T|PromiseLike<T>>):Promise<Awaited<T>[]>;
  function join<T extends readonly unknown[]>(...values:T):Promise<{[K in keyof T]:Awaited<T[K]>}>;
  function map<T,U>(values:Iterable<T|PromiseLike<T>>,mapper:(value:Awaited<T>,index:number)=>U|PromiseLike<U>):Promise<Awaited<U>[]>;
  function reduce<T,U>(values:Iterable<T|PromiseLike<T>>,reducer:(accumulator:U,value:Awaited<T>,index:number)=>U|PromiseLike<U>,initial:U):Promise<U>;
  function any<T>(values:Iterable<T|PromiseLike<T>>):Promise<Awaited<T>>;
  function some<T>(values:Iterable<T|PromiseLike<T>>,count?:number):Promise<Awaited<T>[]>;
  function settle<T>(values:Iterable<T|PromiseLike<T>>):Promise<PromiseSettledResult<Awaited<T>>[]>;
  function isPromiseLike(value:unknown):value is PromiseLike<unknown>;
  function defer<T=unknown>():Deferred<T>;
}
export declare const resolve: typeof when.resolve;
export declare const reject: typeof when.reject;
export declare const all: typeof when.all;
export declare const join: typeof when.join;
export declare const map: typeof when.map;
export declare const reduce: typeof when.reduce;
export declare const any: typeof when.any;
export declare const some: typeof when.some;
export declare const settle: typeof when.settle;
export declare const isPromiseLike: typeof when.isPromiseLike;
export declare const defer: typeof when.defer;

/** Resolve an object's own enumerable string-keyed values while preserving key types. */
export declare function promiseProps<T extends Record<string, unknown>>(object: T): Promise<Partial<{ [K in keyof T]: Awaited<T[K]> }>>;
/** Resolve after a delay; rejects on invalid delay or AbortSignal cancellation. */
export declare function sleep(ms: number, options?: { signal?: AbortSignal }): Promise<void>;
/** Retry an async operation with exponential delay and optional cancellation/predicate. */
export declare function retry<T>(fn: (attempt: number) => T | PromiseLike<T>, options?: {
  retries?: number; delay?: number; factor?: number; signal?: AbortSignal;
  retryIf?: (error: unknown, attempt: number) => boolean;
}): Promise<Awaited<T>>;
/** Map an iterable with bounded concurrency while preserving input order. */
export declare function mapLimit<T, U>(values: Iterable<T>, limit: number, mapper: (value: T, index: number) => U | PromiseLike<U>): Promise<Awaited<U>[]>;
/** Compose functions, awaiting intermediate PromiseLike results when necessary. */
export declare function flowAsync(): <T>(value: T) => T;
export declare function flowAsync<T extends [(...args: any[]) => any, ...Array<(value: any) => any>]>(...functions: T): (...args: Parameters<T[0]>) => ReturnType<T[number]> | Promise<Awaited<ReturnType<T[number]>>>;
/** Debounce calls and resolve/reject the calls in a batch with the latest invocation result. */
export declare function debounceAsync<TArgs extends unknown[], TResult>(fn: (...args: TArgs) => TResult | PromiseLike<TResult>, wait?: number): (...args: TArgs) => Promise<Awaited<TResult>>;

export interface ThrottledFunction<T extends (...args:any[])=>any> { (...args:Parameters<T>):ReturnType<T>|undefined; cancel():void; flush():ReturnType<T>|undefined; pending():boolean; }
export declare function throttle<T extends (...args:any[])=>any>(fn:T,wait?:number,options?:{leading?:boolean;trailing?:boolean}):ThrottledFunction<T>;
export declare function withTimeout<T>(value:T|PromiseLike<T>,ms:number,options?:{signal?:AbortSignal;message?:string}):Promise<Awaited<T>>;

export * from './util-foundation';

export interface IOTextOptions { encoding?: string; fatal?: boolean; ignoreBOM?: boolean; }
export interface IOJSONOptions { space?: number; replacer?: ((this: unknown, key: string, value: unknown) => unknown) | Array<string | number>; reviver?: (this: unknown, key: string, value: unknown) => unknown; }
export interface CSVParseOptions {
  delimiter?: string | 'auto'; quote?: string; headers?: boolean; skipEmptyLines?: boolean;
  dynamicTyping?: boolean; trim?: boolean; comment?: string | null;
}
export interface CSVStringifyOptions {
  delimiter?: string; quote?: string; newline?: string; headers?: boolean;
  columns?: Iterable<string>; nullValue?: string; formulaEscape?: boolean;
}
export interface IOReadOptions extends IOTextOptions {
  signal?: AbortSignal; maxBytes?: number; chunkSize?: number;
  fetch?: typeof globalThis.fetch; requestInit?: RequestInit;
}
export type ByteSource = string | URL | Response | Blob | ArrayBuffer | ArrayBufferView | ReadableStream<Uint8Array> | AsyncIterable<ArrayBuffer | ArrayBufferView>;
export declare function encodeText(value: unknown, options?: Pick<IOTextOptions, 'encoding'>): Uint8Array;
export declare function decodeText(value: ArrayBuffer | ArrayBufferView, options?: IOTextOptions): string;
export declare function encodeJSON(value: unknown, options?: IOJSONOptions): string;
export declare function decodeJSON(input: string | ArrayBuffer | ArrayBufferView, options?: Pick<IOJSONOptions, 'reviver'>): unknown;
export declare function encodeJSONBytes(value: unknown, options?: IOJSONOptions): Uint8Array;
export declare function decodeJSONBytes(value: ArrayBuffer | ArrayBufferView, options?: Pick<IOJSONOptions, 'reviver'>): unknown;
export declare function detectDelimiter(text: string, candidates?: string[]): string;
export declare function parseCSV<T extends Record<string, unknown> = Record<string, unknown>>(input: string, options?: CSVParseOptions & { headers?: true }): T[];
export declare function parseCSV(input: string, options: CSVParseOptions & { headers: false }): unknown[][];
export declare function stringifyCSV(data: Array<Record<string, unknown> | unknown[]>, options?: CSVStringifyOptions): string;
export declare function streamBytes(source: ByteSource, options?: Pick<IOReadOptions, 'signal' | 'chunkSize'>): AsyncGenerator<Uint8Array>;
export declare function collectBytes(source: ByteSource, options?: Pick<IOReadOptions, 'signal' | 'chunkSize' | 'maxBytes'>): Promise<Uint8Array>;
export declare function readBytes(source: ByteSource, options?: IOReadOptions): Promise<Uint8Array>;
export declare function readText(source: ByteSource, options?: IOReadOptions): Promise<string>;
export declare function loadJSON(source: ByteSource, options?: IOReadOptions & Pick<IOJSONOptions, 'reviver'>): Promise<unknown>;
export declare function loadCSV(source: ByteSource, options?: IOReadOptions & CSVParseOptions): Promise<Array<Record<string, unknown>> | unknown[][]>;
export declare function saveJSON(value: unknown, options?: IOJSONOptions): Uint8Array;
export declare function saveCSV(data: Array<Record<string, unknown> | unknown[]>, options?: CSVStringifyOptions): Uint8Array;
export declare function writeText(value: unknown, options?: IOTextOptions): Uint8Array;
export declare function writeBytes(value: ArrayBuffer | ArrayBufferView): Uint8Array;
export type CompressionFormatCrossJS = 'gzip' | 'zlib' | 'deflate' | 'deflate-raw' | 'brotli' | 'zstd';
export declare function detectCompression(input: ArrayBuffer | ArrayBufferView): 'GZIP' | 'ZSTD' | null;
export declare function compressBytes(input: ArrayBuffer | ArrayBufferView, format?: CompressionFormatCrossJS, options?: { maxBytes?: number; zlib?: Record<string, unknown>; global?: typeof globalThis }): Promise<Uint8Array>;
export type DecompressionFormatCrossJS = CompressionFormatCrossJS | 'snappy' | 'lz4' | 'lz4_raw' | 'auto';
export declare function decompressBytes(input: ArrayBuffer | ArrayBufferView, format?: DecompressionFormatCrossJS, options?: { maxBytes?: number; outputLength?: number; zlib?: Record<string, unknown>; global?: typeof globalThis }): Promise<Uint8Array>;
export interface FileAdapter {
  readBytes(path: string, options?: unknown): Promise<Uint8Array>;
  readText(path: string, options?: IOTextOptions): Promise<string>;
  readJSON(path: string, options?: Pick<IOJSONOptions, 'reviver'>): Promise<unknown>;
  readCSV(path: string, options?: CSVParseOptions & IOTextOptions): Promise<Array<Record<string, unknown>> | unknown[][]>;
  writeBytes(path: string, data: ArrayBuffer | ArrayBufferView, options?: unknown): Promise<unknown>;
  writeText(path: string, data: unknown, options?: IOTextOptions): Promise<unknown>;
  writeJSON(path: string, data: unknown, options?: IOJSONOptions): Promise<unknown>;
  writeCSV(path: string, data: Array<Record<string, unknown>> | unknown[][], options?: CSVStringifyOptions): Promise<unknown>;
}
export declare function createFileAdapter(fs: {
  readFile(path: string, options?: unknown): unknown | Promise<unknown>;
  writeFile(path: string, data: Uint8Array, options?: unknown): unknown | Promise<unknown>;
}): FileAdapter;


export declare function mean(values: Iterable<number>): number | null;
export declare function median(values: Iterable<number>): number | null;
export declare function mode<T>(values: Iterable<T>): T | null;
export declare function variance(values: Iterable<number>, options?: { sample?: boolean }): number | null;
export declare function standardDeviation(values: Iterable<number>, options?: { sample?: boolean }): number | null;
export declare function normed(values: Iterable<number>, p?: number): number[];
export declare function rescale(values: Iterable<number>, lower?: number, upper?: number): number[];
export declare function sequentialFill(length: number, start?: number, step?: number): number[];
export declare function toArray<T>(value: Iterable<T> | ArrayLike<T>, offset?: number): T[];
export declare function isArrayLike(value: unknown): value is ArrayLike<unknown>;
export declare function forEach<T>(values: Iterable<T> | ArrayLike<T>, callback: (value:T,index:number,source:unknown)=>void, thisArg?: unknown): unknown;
export declare function filter<T>(values: Iterable<T> | ArrayLike<T>, callback: (value:T,index:number,source:unknown)=>unknown, thisArg?: unknown): T[];
export declare function every<T>(values: Iterable<T> | ArrayLike<T>, callback: (value:T,index:number,source:unknown)=>unknown, thisArg?: unknown): boolean;
export declare function indexOf<T>(values: Iterable<T>, value:T, fromIndex?:number):number;
export declare function lastIndexOf<T>(values: Iterable<T>, value:T, fromIndex?:number):number;
export declare function contains<T>(values: Iterable<T>, value:T):boolean;
export interface XYSeries<X = number, Y = number> { x: X[] | ArrayLike<X>; y: Y[] | ArrayLike<Y>; }
export declare function sortXY<X,Y>(series:XYSeries<X,Y>):XYSeries<X,Y>;
export declare function uniqueXY<X,Y>(series:XYSeries<X,Y>, options?:{keep?:'first'|'last'}):XYSeries<X,Y>;
export declare function closestXY<X extends number,Y>(series:XYSeries<X,Y>, target:number):{x:X;y:Y;index:number}|null;
export declare function filterXY<X,Y>(series:XYSeries<X,Y>, predicate:(x:X,y:Y,index:number)=>unknown):XYSeries<X,Y>;
export declare function maxXY<X,Y extends number>(series:XYSeries<X,Y>):{x:X;y:Y;index:number}|null;
export declare function covarianceXY(series:XYSeries<number,number>, options?:{sample?:boolean}):number|null;
export declare function numSort(a:number,b:number):number;

export * from './util-crypto.d.ts';

/** Generic object paths accepted by the shared object helpers. */
export type ObjectPath = string | number | symbol | readonly (string | number | symbol)[];
export declare function get(object: unknown, path: ObjectPath, fallback?: unknown): unknown;
export declare function has(object: unknown, path: ObjectPath): boolean;
export declare function set<TObject extends object, K extends keyof TObject>(object: TObject, path: K, value: TObject[K]): TObject;
export declare function set<TObject, TValue>(object: TObject, path: ObjectPath, value: TValue): TObject | TValue;
export declare function pick<T extends object, K extends keyof T>(object: T, keys: readonly K[]): Partial<Pick<T, K>>;
export declare function omit<T extends object, K extends keyof T>(object: T, keys: readonly K[]): Partial<Omit<T, K>>;
export declare function mapValues<T extends Record<string, unknown>, TValue>(object: T, mapper: (value: T[keyof T], key: keyof T, source: T) => TValue): Partial<{ [K in keyof T]: TValue }>;
export declare function mapKeys<T extends Record<string, unknown>, K extends PropertyKey>(object: T, mapper: (value: T[keyof T], key: keyof T, source: T) => K): Partial<Record<K, T[keyof T]>>;
export declare function mapEntries<T extends Record<string, unknown>, TValue>(object: T, mapper: (entry: [string, T[keyof T]], index: number) => readonly [PropertyKey, TValue]): Partial<Record<PropertyKey, TValue>>;
export declare function invert<T extends Record<string, PropertyKey>>(object: T): Partial<Record<PropertyKey, Extract<keyof T, string>>>;
export declare function isPlainObject(value: unknown): value is Record<PropertyKey, unknown>;
export declare function shallowClone<T>(value: T): T;
export declare function prop(path: ObjectPath): (value: unknown) => unknown;
export declare function matches(value: unknown, pattern: object): boolean;

/** Convert an ArrayBuffer or view to a byte view without copying. */
export declare function toUint8Array(value: ArrayBuffer | ArrayBufferView): Uint8Array;
/** Concatenate byte buffers and views into one newly allocated byte array. */
export declare function concatUint8Arrays(chunks: Iterable<ArrayBuffer | ArrayBufferView>): Uint8Array;

/** Encode and decode Base64 data using shared byte algorithms. */
export declare function encodeBase64(value: ArrayBuffer | ArrayBufferView, options?: { urlSafe?: boolean; padding?: boolean }): string;
export declare function decodeBase64(value: string, options?: { urlSafe?: boolean }): Uint8Array;

export * from './util-webgpu';
export * from './util-gpu';

/** Shared Web Crypto provider helpers. */
export * from './util-crypto';

/** Complete ProtobufJS-compatible runtime namespace. */
export declare const protobufjs: typeof import('../src/util/protobufjs/upstream');

/** Cesium-compatible glTF utilities exposed through the utility aggregate. */
export declare const gltf: typeof import('../src/util/io/gltf/index');


export type NDArrayDType = 'float64' | 'float32' | 'int32' | 'uint32' | 'int16' | 'uint16' | 'int8' | 'uint8' | 'uint8clamped';
export interface DTypeInfo {
  readonly name: string;
  readonly kind: 'float' | 'integer' | 'string' | 'boolean' | 'timestamp' | 'mixed';
  readonly bits: number | null;
  readonly bytesPerElement: number | null;
  readonly signed: boolean | null;
  readonly clamped?: boolean;
  readonly numeric: boolean;
  readonly typedArray: (new (length: number) => NumericTypedArray) | null;
}
export declare const NUMERIC_DTYPES: Readonly<Record<NDArrayDType, new (length: number) => NumericTypedArray>>;
export declare const DTYPE_INFO: Readonly<Record<NDArrayDType | 'bigint' | 'string' | 'boolean' | 'date' | 'mixed', DTypeInfo>>;
export declare function getDTypeInfo(dtype: string): DTypeInfo;
export declare function isNumericDType(dtype: string): dtype is NDArrayDType;
export declare function dtypeForTypedArray(value: unknown): NDArrayDType | undefined;
export declare function inferNumericDType(value: unknown, fallback?: NDArrayDType): NDArrayDType;
/** Deterministic CrossJS promotion policy; not full NumPy dtype promotion parity. */
export declare function promoteNumericDTypes(...dtypes: NDArrayDType[]): NDArrayDType;
export declare function promoteNumericDTypes(dtypes: NDArrayDType[]): NDArrayDType;
export type NumericCastingRule = 'no' | 'safe' | 'same-kind' | 'unsafe';
export declare function canCastNumericDType(sourceDType: NDArrayDType, targetDType: NDArrayDType, casting?: NumericCastingRule): boolean;
export declare function castNumericArray(values: ArrayLike<number>, targetDType: NDArrayDType, options?: { sourceDType?: NDArrayDType; casting?: NumericCastingRule }): NumericTypedArray;

export type NumericTypedArray = Float64Array | Float32Array | Int32Array | Uint32Array | Int16Array | Uint16Array | Int8Array | Uint8Array | Uint8ClampedArray;
export declare const NDARRAY_DTYPES: Readonly<Record<NDArrayDType, new (length: number) => NumericTypedArray>>;
export type NDArrayIndexInput = number | ArrayLike<number> | NDArray | NDArrayIndexInput[];
export type NDArrayNestedArray = number | NDArrayNestedArray[];
export declare class NDArray {
  constructor(data: NumericStorage | NumericTypedArray | ArrayBufferLike | number[] | null, shape: number[], options?: { dtype?: NDArrayDType; offset?: number; strides?: number[]; readonly?: boolean });
  readonly storage: NumericStorage; readonly data: NumericTypedArray; readonly shape: readonly number[]; readonly strides: readonly number[];
  readonly offset: number; readonly dtype: NDArrayDType; readonly size: number; readonly rank: number; readonly readonly: boolean;
  readonly memoryDomain: 'host' | 'shared'; readonly ownership: 'owned' | 'borrowed' | 'shared'; readonly alignment: boolean;
  static from(data: unknown, shape: number[], options?: { dtype?: NDArrayDType }): NDArray;
  static zeros(shape: number[], options?: { dtype?: NDArrayDType }): NDArray;
  static ones(shape: number[], options?: { dtype?: NDArrayDType }): NDArray;
  get(...indices: number[]): number; set(value: number, ...indices: number[]): this;
  view(shape: number[], options?: { offset?: number; strides?: number[] }): NDArray;
  reshape(shape: number[]): NDArray; transpose(axes?: number[]): NDArray;
  slice(axis: number, start?: number, end?: number, step?: number): NDArray; reverse(axis?: number): NDArray;
  /** NumPy-style indexed extraction; axis omitted means flatten first. */
  take(indices: number | ArrayLike<number> | NDArrayIndexInput, axis?: number): NDArray;
  /** Gather one value per output coordinate using an index array of matching rank. */
  takeAlongAxis(indices: ArrayLike<number> | NDArrayIndexInput, axis: number): NDArray;
  broadcastTo(shape: number[]): NDArray; isContiguous(): boolean; copy(): NDArray; astype(dtype: NDArrayDType, options?: { casting?: NumericCastingRule; copy?: boolean }): NDArray;
  map(callback: (value: number, index: number) => number, options?: { dtype?: NDArrayDType }): NDArray;
  reduce(callback: (accumulator: number, value: number, index: number) => number, initialValue?: number): number;
  add(other: number | NDArray, options?: { dtype?: NDArrayDType | 'promote' }): NDArray; subtract(other: number | NDArray, options?: { dtype?: NDArrayDType | 'promote' }): NDArray;
  multiply(other: number | NDArray, options?: { dtype?: NDArrayDType | 'promote' }): NDArray; divide(other: number | NDArray, options?: { dtype?: NDArrayDType | 'promote' }): NDArray;
  sum(): number; sum(axis: number, options?: { keepdims?: boolean }): NDArray;
  mean(): number; mean(axis: number, options?: { keepdims?: boolean }): NDArray;
  min(): number; min(axis: number, options?: { keepdims?: boolean }): NDArray;
  max(): number; max(axis: number, options?: { keepdims?: boolean }): NDArray;
  matmul(other: NDArray): NDArray;
  toArray(): NDArrayNestedArray;
}

export declare class NumericStorage {
  constructor(source: NumericStorage | NumericTypedArray | ArrayBufferLike | number[] | null, options?: { dtype?: NDArrayDType; length?: number; byteOffset?: number; copy?: boolean; ownership?: 'owned' | 'borrowed' | 'shared'; readonly?: boolean });
  static allocate(length: number, options?: { dtype?: NDArrayDType; ownership?: 'owned' | 'borrowed' | 'shared'; readonly?: boolean }): NumericStorage;
  static from(source: NumericStorage | NumericTypedArray | ArrayBufferLike | number[] | null, options?: { dtype?: NDArrayDType; copy?: boolean; ownership?: 'owned' | 'borrowed' | 'shared'; readonly?: boolean }): NumericStorage;
  static fromTransferable(descriptor: { type: 'crossjs.numeric-storage'; version: 1; dtype: NDArrayDType; buffer: ArrayBufferLike; byteOffset: number; length: number; readonly?: boolean }): NumericStorage;
  readonly data: NumericTypedArray; readonly dtype: NDArrayDType; readonly ownership: 'owned' | 'borrowed' | 'shared'; readonly readonly: boolean;
  readonly memoryDomain: 'host' | 'shared'; readonly contiguous: true; readonly alignment: boolean;
  readonly length: number; readonly byteLength: number; readonly byteOffset: number; readonly buffer: ArrayBufferLike; readonly shared: boolean;
  view(offset?: number, length?: number): NumericStorage; toTypedArray(options?: { copy?: boolean }): NumericTypedArray; clone(): NumericStorage;
  toTransferable(options?: { copy?: boolean }): { descriptor: { type: 'crossjs.numeric-storage'; version: 1; dtype: NDArrayDType; buffer: ArrayBufferLike; byteOffset: number; length: number; readonly: boolean }; transferList: ArrayBuffer[] };
}
export declare const NUMERIC_STORAGE_DTYPES: Readonly<Record<NDArrayDType, new (length: number) => NumericTypedArray>>;
export declare class Column {
  constructor(storage: NumericStorage | NumericTypedArray | number[], options?: { name?: string; offset?: number; stride?: number; length?: number; nullMask?: Uint8Array; maskOffset?: number; maskStride?: number; missingMask?: Uint8Array; missingOffset?: number; missingStride?: number; readonly?: boolean; dtype?: NDArrayDType });
  static from(values: Iterable<number | null | undefined>, options?: { dtype?: NDArrayDType; name?: string }): Column;
  static fromNDArray(array: NDArray, options?: { name?: string }): Column;
  static fromJSON(value: { name?: string | null; dtype?: NDArrayDType; values: Array<number | null | undefined | { __crossjsMissing: true } | { __crossjsNumber: string }> }, options?: { dtype?: NDArrayDType; name?: string }): Column;
  readonly storage: NumericStorage; readonly name: string | null; readonly offset: number; readonly stride: number; readonly length: number;
  readonly dtype: NDArrayDType; readonly data: NumericTypedArray; readonly nullMask: Uint8Array; readonly nullCount: number; readonly missingMask: Uint8Array; readonly missingCount: number; readonly readonly: boolean;
  readonly memoryDomain: 'host' | 'shared'; readonly ownership: 'owned' | 'borrowed' | 'shared';
  get(index: number): number | null | undefined; set(index: number, value: number | null | undefined): this;
  slice(start?: number, end?: number, step?: number): Column; astype(dtype: NDArrayDType, options?: { casting?: NumericCastingRule }): Column; toNDArray(options?: { copy?: boolean; nulls?: 'zero'; fillValue?: number }): NDArray;
  toArray(): Array<number | null | undefined>; toJSON(): { name: string | null; dtype: NDArrayDType; values: Array<number | null | undefined | { __crossjsMissing: true } | { __crossjsNumber: string }> };
}

export type TableAggregateOperation = 'count' | 'sum' | 'mean' | 'min' | 'max';
/** Structural contract shared by numeric Column and primitive-value Table columns. */
export type TableDType = NDArrayDType | 'string' | 'boolean' | 'date' | 'bigint' | 'mixed';
export interface TableColumn<T = unknown> {
  readonly name: string | null;
  readonly length: number;
  readonly dtype: string;
  readonly readonly: boolean;
  readonly memoryDomain: 'host' | 'shared';
  readonly ownership: 'owned' | 'borrowed' | 'shared';
  readonly nullCount: number;
  readonly missingCount: number;
  get(index: number): T | null | undefined;
  set(index: number, value: T | null | undefined): this;
  slice(start?: number, end?: number, step?: number): TableColumn<T>;
  toArray(): Array<T | null | undefined>;
}
export interface TableAggregateSpec { column: string; op?: TableAggregateOperation; }
export interface TableSortSpec { column: string; direction?: 'asc' | 'desc'; nulls?: 'first' | 'last'; }
export interface TableGroup { key: unknown; table: Table; }
export type ArrowPrimitiveType =
  | { name: 'int'; bitWidth: 8 | 16 | 32 | 64; signed: boolean }
  | { name: 'floatingpoint'; precision: 'SINGLE' | 'DOUBLE' }
  | { name: 'bool' }
  | { name: 'utf8' }
  | { name: 'timestamp'; unit: 'MILLISECOND'; timezone: null };
export interface ArrowBufferField {
  name: string;
  nullable: boolean;
  type: ArrowPrimitiveType;
  metadata?: Record<string, string>;
}
export interface ArrowBufferColumn {
  name: string;
  length: number;
  offset: number;
  nullCount: number;
  /** Arrow physical buffer order: validity + values, or validity + offsets + values for UTF-8. */
  buffers: Array<Uint8Array | null>;
  copyBehavior: 'borrowed-view' | 'materialized';
}
export interface ArrowBufferTable {
  format: 'crossjs.arrow-buffer-table';
  version: 1;
  schema: { fields: ArrowBufferField[] };
  rowCount: number;
  columns: ArrowBufferColumn[];
}

export interface ArrowChunkedColumn {
  name: string;
  length: number;
  nullCount: number;
  chunks: ArrowBufferColumn[];
}
export interface ArrowChunkedTable {
  format: 'crossjs.arrow-chunked-table';
  version: 1;
  schema: { fields: ArrowBufferField[] };
  rowCount: number;
  columns: ArrowChunkedColumn[];
}
export interface ArrowRecordBatch {
  rowCount: number;
  columns: ArrowBufferColumn[];
}
export interface ArrowRecordBatches {
  format: 'crossjs.arrow-record-batches';
  version: 1;
  schema: { fields: ArrowBufferField[] };
  rowCount: number;
  batches: ArrowRecordBatch[];
}

export type TableIndexLabel = string | number | bigint | boolean | Date | null | undefined;
export interface TableIndexJSON {
  type: 'crossjs.table-index';
  version: 1;
  name: string | null;
  values: Array<TableIndexLabel | { __crossjsMissing: true } | { __crossjsNumber: string } | { __crossjsDate: string } | { __crossjsBigInt: string }>;
}
export declare class TableIndex {
  constructor(labels: Iterable<TableIndexLabel>, options?: { name?: string | null });
  readonly length: number;
  readonly name: string | null;
  getAt(position: number): TableIndexLabel;
  positionOf(label: TableIndexLabel): number;
  positionsOf(label: TableIndexLabel): number[];
  slice(start?: number, end?: number, step?: number): TableIndex;
  take(indices: number[]): TableIndex;
  toArray(): TableIndexLabel[];
  [Symbol.iterator](): IterableIterator<TableIndexLabel>;
  equals(other: TableIndex): boolean;
  toJSON(): TableIndexJSON;
  static fromJSON(value: TableIndexJSON): TableIndex;
}

export declare class Table {
  constructor(columns: Record<string, Column | Iterable<unknown>> | Map<string, Column | Iterable<unknown>>, options?: { rowCount?: number; dtypes?: Record<string, TableDType>; index?: TableIndex | Iterable<TableIndexLabel> });
  static fromColumns(columns: Record<string, Column | Iterable<unknown>> | Map<string, Column | Iterable<unknown>>, options?: { rowCount?: number; dtypes?: Record<string, TableDType>; index?: TableIndex | Iterable<TableIndexLabel> }): Table;
  static fromRows(rows: Array<Record<string, unknown>>, options?: { dtypes?: Record<string, TableDType>; index?: TableIndex | Iterable<TableIndexLabel> }): Table;
  static fromJSON(value: unknown, options?: unknown): Table;
  static fromCSV(text: string, options?: { delimiter?: string }): Table;
  readonly rowCount: number; readonly columnCount: number; readonly names: readonly string[]; readonly readonly: boolean; readonly index: TableIndex;
  positionOf(label: TableIndexLabel): number; positionsOf(label: TableIndexLabel): number[]; loc(label: TableIndexLabel): Table;
  has(name: string): boolean; column(name: string): TableColumn; get(rowIndex: number, name: string): unknown;
  row(rowIndex: number): Record<string, unknown>; toRows(): Array<Record<string, unknown>>;
  select(names: string[]): Table; drop(names: string | string[]): Table; slice(start?: number, end?: number, step?: number): Table;
  filter(predicate: (row: Record<string, unknown>, index: number) => unknown): Table;
  withColumn(name: string, values: Column | Iterable<unknown>, options?: { dtype?: TableDType }): Table;
  rename(mapping: Record<string, string>): Table; groupBy(keys: string | string[]): TableGroup[];
  aggregate(specs: Record<string, TableAggregateSpec>, options?: { by?: string | string[] }): Table;
  sortBy(specs: string | TableSortSpec | Array<string | TableSortSpec>, options?: { nulls?: 'first' | 'last' }): Table;
  distinct(keys?: string | string[]): Table; take(indices: number[]): Table;
  join(other: Table, options?: { on?: string | string[]; how?: 'inner' | 'left' | 'right' | 'full'; suffixes?: [string, string] }): Table;
  toJSON(): { type: 'crossjs.table'; version: 2; rowCount: number; index: TableIndexJSON; columns: unknown[] };
  toCSV(options?: { delimiter?: string; lineEnding?: string }): string;
  toArrowBuffers(options?: { copy?: boolean }): ArrowBufferTable;
  static fromArrowBuffers(value: ArrowBufferTable, options?: { copy?: boolean; readonly?: boolean }): Table;
  toArrowChunkedBuffers(options?: { chunkSize?: number; copy?: boolean }): ArrowChunkedTable;
  static fromArrowChunkedBuffers(value: ArrowChunkedTable, options?: { copy?: boolean; readonly?: boolean }): Table;
  toArrowRecordBatches(options?: { batchSize?: number; copy?: boolean }): ArrowRecordBatches;
  static fromArrowRecordBatches(value: ArrowRecordBatches, options?: { copy?: boolean; readonly?: boolean }): Table;
  /** @deprecated Logical-value projection only; use toArrowBuffers() for physical layouts. */
  toArrowData(): { format: 'crossjs.arrow-data'; version: 1; schema: Array<{ name: string; type: string; nullable: boolean }>; rowCount: number; columns: Array<{ name: string; values: unknown[] }> };
}

export * from './util-geodesy';

export * from './util-spatial';

/** Labelled one-dimensional data with explicit positional and label-based access. */
export type SeriesDType = TableDType;
type SeriesArithmeticScalar<T, AllowBigInt extends boolean = true> =
  [T] extends [number] ? number :
  [T] extends [bigint] ? bigint :
  [T] extends [string] ? (AllowBigInt extends true ? number | bigint : number) :
  number | bigint;
type SeriesArithmeticSeries<T, U, AllowBigInt extends boolean = true> =
  [T] extends [number] ? ([U] extends [bigint] ? never : Series<U>) :
  [T] extends [bigint] ? ([U] extends [number] ? never : AllowBigInt extends true ? Series<U> : [U] extends [bigint] ? Series<U> : never) :
  [T] extends [string] ? ([U] extends [bigint] ? AllowBigInt extends true ? Series<U> : never : Series<U>) :
  Series<U>;
export interface SeriesColumn<T = unknown> {
  readonly length: number; readonly dtype: string; readonly nullCount: number; readonly missingCount: number;
  get(position: number): T | null | undefined; toArray(): Array<T | null | undefined>;
}
export declare class Series<T = unknown> {
  constructor(values: Iterable<T | null | undefined> | Column, options?: { index?: TableIndex | Iterable<TableIndexLabel>; name?: string | null; dtype?: SeriesDType });
  static from<T = unknown>(values: Iterable<T | null | undefined> | Column, options?: { index?: TableIndex | Iterable<TableIndexLabel>; name?: string | null; dtype?: SeriesDType }): Series<T>;
  static fromJSON(value: unknown): Series;
  readonly length: number; readonly size: number; readonly dtype: string; readonly name: string | null;
  readonly nullCount: number; readonly missingCount: number; readonly index: TableIndex; readonly values: SeriesColumn<T>;
  getAt(position: number): T | null | undefined; iloc(position: number): T | null | undefined;
  positionOf(label: TableIndexLabel): number; positionsOf(label: TableIndexLabel): number[];
  loc(label: TableIndexLabel): T | null | undefined | Series<T>; at(label: TableIndexLabel): T | null | undefined;
  toArray(): Array<T | null | undefined>; toObject(): Record<string, T | null | undefined>;
  take(indices: number[]): Series<T>; slice(start?: number, end?: number, step?: number): Series<T>;
  filter(predicate: (value: T | null | undefined, label: TableIndexLabel, position: number) => unknown): Series<T>;
  map<U>(mapper: (value: T | null | undefined, label: TableIndexLabel, position: number) => U, options?: { name?: string | null; dtype?: SeriesDType }): Series<U>;
  rename(name: string | null): Series<T>;
  add(this: Series<number>, other: Series<number> | number, options?: { dtype?: SeriesDType }): Series<number>;
  add(this: Series<bigint>, other: Series<bigint> | bigint, options?: { dtype?: 'bigint' }): Series<bigint>;
  add<U>(this: Series<T>, other: SeriesArithmeticSeries<T, U, true>, options?: { dtype?: SeriesDType }): Series<unknown>;
  add(this: Series<T>, other: SeriesArithmeticScalar<T, true>, options?: { dtype?: SeriesDType }): Series<unknown>;
  subtract(this: Series<number>, other: Series<number> | number, options?: { dtype?: SeriesDType }): Series<number>;
  subtract(this: Series<bigint>, other: Series<bigint> | bigint, options?: { dtype?: 'bigint' }): Series<bigint>;
  subtract<U>(this: Series<T>, other: SeriesArithmeticSeries<T, U, false>, options?: { dtype?: SeriesDType }): Series<unknown>;
  subtract(this: Series<T>, other: SeriesArithmeticScalar<T, false>, options?: { dtype?: SeriesDType }): Series<unknown>;
  multiply(this: Series<number>, other: Series<number> | number, options?: { dtype?: SeriesDType }): Series<number>;
  multiply(this: Series<bigint>, other: Series<bigint> | bigint, options?: { dtype?: 'bigint' }): Series<bigint>;
  multiply<U>(this: Series<T>, other: SeriesArithmeticSeries<T, U, false>, options?: { dtype?: SeriesDType }): Series<unknown>;
  multiply(this: Series<T>, other: SeriesArithmeticScalar<T, false>, options?: { dtype?: SeriesDType }): Series<unknown>;
  divide(this: Series<number>, other: Series<number> | number, options?: { dtype?: SeriesDType }): Series<number>;
  divide(this: Series<bigint>, other: Series<bigint> | bigint, options?: { dtype?: 'bigint' }): Series<bigint>;
  divide<U>(this: Series<T>, other: SeriesArithmeticSeries<T, U, false>, options?: { dtype?: SeriesDType }): Series<unknown>;
  divide(this: Series<T>, other: SeriesArithmeticScalar<T, false>, options?: { dtype?: SeriesDType }): Series<unknown>;
  toJSON(): { type: 'crossjs.series'; version: 1; name: string | null; dtype: string; index: TableIndexJSON; values: unknown[] };
}

// Additive language-neutral primitives; implementation and contract live together.
export * from '../src/util/primitives/index.js';
