export type Option<T> =
  | { readonly kind: 'option'; readonly isSome: true; readonly value: T }
  | { readonly kind: 'option'; readonly isSome: false };
export type Result<T, E = unknown> =
  | { readonly kind: 'result'; readonly isOk: true; readonly value: T }
  | { readonly kind: 'result'; readonly isOk: false; readonly error: E };
export interface Variant<Tag extends string = string, Value = unknown> {
  readonly kind: 'variant'; readonly tag: Tag; readonly value: Value;
}
export declare const UNIT: Readonly<{ kind: 'unit' }>;
export declare const Option: Readonly<{ some: <T>(value: T) => Option<T>; none: <T = never>() => Option<T>; isOption: (value: unknown) => value is Option<unknown>; map: typeof optionMap; flatMap: typeof optionFlatMap; orElse: typeof optionOrElse }>;
export declare function optionSome<T>(value: T): Option<T>;
export declare function optionNone<T = never>(): Option<T>;
export declare function isOption(value: unknown): value is Option<unknown>;
export declare function optionMap<T, U>(value: Option<T>, fn: (value: T) => U): Option<U>;
export declare function optionFlatMap<T, U>(value: Option<T>, fn: (value: T) => Option<U>): Option<U>;
export declare function optionOrElse<T, U>(value: Option<T>, fallback: U | (() => U)): T | U;
export declare const Result: Readonly<{ ok: typeof resultOk; err: typeof resultErr; isResult: typeof isResult; map: typeof resultMap; mapError: typeof resultMapError; andThen: typeof resultAndThen; unwrapOr: typeof resultUnwrapOr }>;
export declare function resultOk<T>(value: T): Result<T, never>;
export declare function resultErr<E = unknown>(error: E): Result<never, E>;
export declare function isResult(value: unknown): value is Result<unknown, unknown>;
export declare function resultMap<T, U, E>(value: Result<T, E>, fn: (value: T) => U): Result<U, E>;
export declare function resultMapError<T, E, F>(value: Result<T, E>, fn: (error: E) => F): Result<T, F>;
export declare function resultAndThen<T, U, E, F>(value: Result<T, E>, fn: (value: T) => Result<U, F>): Result<U, E | F>;
export declare function resultUnwrapOr<T, E, U>(value: Result<T, E>, fallback: U | ((error: E) => U)): T | U;
export declare const Variant: Readonly<{ of: typeof variant; isVariant: typeof isVariant }>;
export declare function variant<Tag extends string, T>(tag: Tag, value: T): Variant<Tag, T>;
export declare function isVariant<Tag extends string>(value: unknown, tag?: Tag): value is Variant<Tag, unknown>;
export declare class ByteSpan {
  constructor(bytes: Uint8Array, ownership?: 'borrowed' | 'owned');
  static from(source: ArrayBuffer | SharedArrayBuffer | ArrayBufferView, options?: { copy?: boolean }): ByteSpan;
  static copy(source: ArrayBuffer | SharedArrayBuffer | ArrayBufferView): ByteSpan;
  readonly byteLength: number; readonly byteOffset: number; readonly buffer: ArrayBufferLike;
  readonly ownership: 'borrowed' | 'owned';
  slice(start?: number, end?: number): ByteSpan;
  toUint8Array(options?: { copy?: boolean }): Uint8Array;
  copy(): ByteSpan;
}
export declare class BitSet {
  constructor(size: number, words?: Uint32Array);
  static allocate(size: number, fill?: boolean): BitSet;
  readonly size: number;
  get(index: number): boolean;
  set(index: number, value?: boolean): this;
  fill(value?: boolean): this;
  count(): number;
  clone(): BitSet;
  and(other: BitSet): BitSet; or(other: BitSet): BitSet; xor(other: BitSet): BitSet; not(): BitSet;
  toUint32Array(): Uint32Array; toUint8Array(): Uint8Array;
}
export declare class Range implements Iterable<number> {
  constructor(start: number, stop: number, step?: number);
  static from(start: number, stop: number, options?: { step?: number }): Range;
  readonly start: number; readonly stop: number; readonly step: number; readonly length: number;
  [Symbol.iterator](): IterableIterator<number>; toArray(): number[];
}
export declare class Slice {
  constructor(start?: number | null, stop?: number | null, step?: number);
  static from(start?: number | null, stop?: number | null, step?: number): Slice;
  readonly start: number | null; readonly stop: number | null; readonly step: number;
  normalize(length: number): Readonly<{ start: number; stop: number; step: number; length: number }>;
}
export declare class Interval {
  constructor(start: number, end: number, options?: { closed?: 'both' | 'left' | 'right' | 'neither' });
  readonly start: number; readonly end: number; readonly closed: 'both' | 'left' | 'right' | 'neither';
  contains(value: number): boolean;
}
export type NumericDType = 'int8' | 'uint8' | 'int16' | 'uint16' | 'int32' | 'uint32' | 'uint8clamped' | 'float32' | 'float64';
export declare function numericLimits(dtype: NumericDType): Readonly<{ min: number; max: number }>;
export declare function checkedCast(value: number, dtype: NumericDType): Result<number, RangeError>;
export declare function checkedAdd(a: number, b: number, dtype?: NumericDType): Result<number, RangeError>;
export declare function checkedSubtract(a: number, b: number, dtype?: NumericDType): Result<number, RangeError>;
export declare function checkedMultiply(a: number, b: number, dtype?: NumericDType): Result<number, RangeError>;
export declare function enumerate<T>(iterable: Iterable<T>, start?: number): IterableIterator<[number, T]>;
export declare function zipIterables<T extends unknown[]>(...iterables: { [K in keyof T]: Iterable<T[K]> }): IterableIterator<T>;
export declare function closeIterator<T>(iterator: Iterator<T>): IteratorResult<T> | undefined;
export default {
  UNIT, Option, Result, Variant, optionSome, optionNone, isOption, optionMap, optionFlatMap, optionOrElse,
  resultOk, resultErr, isResult, resultMap, resultMapError, resultAndThen, resultUnwrapOr,
  variant, isVariant, ByteSpan, BitSet, Range, Slice, Interval,
  numericLimits, checkedCast, checkedAdd, checkedSubtract, checkedMultiply,
  enumerate, zipIterables, closeIterator
};
