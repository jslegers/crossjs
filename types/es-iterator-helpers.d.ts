export interface IteratorObject<T> extends IterableIterator<T> {
  map<U>(callback: (value: T, index: number) => U): IteratorObject<U>;
  filter<S extends T>(callback: (value: T, index: number) => value is S): IteratorObject<S>;
  filter(callback: (value: T, index: number) => unknown): IteratorObject<T>;
  take(limit: number): IteratorObject<T>;
  drop(limit: number): IteratorObject<T>;
  flatMap<U>(callback: (value: T, index: number) => Iterable<U> | Iterator<U>): IteratorObject<U>;
  toArray(): T[];
  forEach(callback: (value: T, index: number) => void): void;
  reduce(callback: (accumulator: T, value: T, index: number) => T): T;
  reduce<U>(callback: (accumulator: U, value: T, index: number) => U, initialValue: U): U;
  some(callback: (value: T, index: number) => unknown): boolean;
  every(callback: (value: T, index: number) => unknown): boolean;
  find<S extends T>(callback: (value: T, index: number) => value is S): S | undefined;
  find(callback: (value: T, index: number) => unknown): T | undefined;
}
export declare class Iterator<T = unknown> implements IteratorObject<T> {
  static from<T>(value: Iterable<T> | Iterator<T>): IteratorObject<T>;
  next(...args: [] | [undefined]): IteratorResult<T>;
  return?(value?: unknown): IteratorResult<T>;
  [Symbol.iterator](): Iterator<T>;
  map<U>(callback: (value: T, index: number) => U): IteratorObject<U>;
  filter<S extends T>(callback: (value: T, index: number) => value is S): IteratorObject<S>;
  filter(callback: (value: T, index: number) => unknown): IteratorObject<T>;
  take(limit: number): IteratorObject<T>;
  drop(limit: number): IteratorObject<T>;
  flatMap<U>(callback: (value: T, index: number) => Iterable<U> | Iterator<U>): IteratorObject<U>;
  toArray(): T[];
  forEach(callback: (value: T, index: number) => void): void;
  reduce(callback: (accumulator: T, value: T, index: number) => T): T;
  reduce<U>(callback: (accumulator: U, value: T, index: number) => U, initialValue: U): U;
  some(callback: (value: T, index: number) => unknown): boolean;
  every(callback: (value: T, index: number) => unknown): boolean;
  find<S extends T>(callback: (value: T, index: number) => value is S): S | undefined;
  find(callback: (value: T, index: number) => unknown): T | undefined;
}
export declare function detect(globalObject?: any): boolean;
export declare function install(globalObject?: any): typeof Iterator;
declare const iteratorHelpers: { Iterator: typeof Iterator; detect: typeof detect; install: typeof install };
export default iteratorHelpers;
