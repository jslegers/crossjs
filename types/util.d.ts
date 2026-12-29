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
export declare class TreeMap<K = unknown, V = unknown> implements Iterable<[K, V]> {
  constructor(comparator?: (a: K, b: K) => number);
  readonly size: number; get(key: K): V | undefined; has(key: K): boolean;
  set(key: K, value: V): this; put(key: K, value: V): V | undefined;
  delete(key: K): boolean; clear(): void; firstKey(): K | undefined; lastKey(): K | undefined;
  lowerKey(key: K): K | undefined; floorKey(key: K): K | undefined;
  ceilingKey(key: K): K | undefined; higherKey(key: K): K | undefined;
  entries(): IterableIterator<[K, V]>; keys(): IterableIterator<K>; values(): IterableIterator<V>;
  [Symbol.iterator](): IterableIterator<[K, V]>;
}
export declare class TreeSet<T = unknown> implements Iterable<T> {
  constructor(values?: Iterable<T>, comparator?: (a: T, b: T) => number);
  readonly size: number; add(value: T): this; has(value: T): boolean;
  delete(value: T): boolean; clear(): void; first(): T | undefined; last(): T | undefined;
  toArray(): T[]; values(): IterableIterator<T>; keys(): IterableIterator<T>;
  entries(): IterableIterator<[T, T]>; [Symbol.iterator](): IterableIterator<T>;
}
export declare class Arrays {
  static sort<T>(array: T[], comparator?: ((a: T, b: T) => number) | { compare(a: T, b: T): number }): T[];
  static sort<T>(array: T[], fromIndex: number, toIndex: number, comparator?: ((a: T, b: T) => number) | { compare(a: T, b: T): number }): T[];
  static asList<T>(values: Iterable<T>): ArrayList<T>;
}

export * from './util-foundation';
