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
export interface Deferred<T> { promise:Promise<T>; resolve(value:T|PromiseLike<T>):void; reject(reason?:unknown):void; readonly settled:boolean; }
export declare function deferred<T=unknown>():Deferred<T>;
export interface CancelableFunction<T extends (...args:any[])=>any> { (...args:Parameters<T>):void; cancel():void; pending():boolean; }
export declare function debounce<T extends (...args:any[])=>any>(fn:T,wait?:number):CancelableFunction<T>;
export interface PromiseSettlement<T> { status:'fulfilled'; value:T } | { status:'rejected'; reason:unknown };
export interface Deferred<T> { promise:Promise<T>; resolve(value:T|PromiseLike<T>):void; reject(reason?:unknown):void; readonly settled:boolean; }
export declare function when<T>(value:T|PromiseLike<T>,fulfilled?:(value:Awaited<T>)=>unknown,rejected?:(reason:unknown)=>unknown):Promise<unknown>;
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

export interface ThrottledFunction<T extends (...args:any[])=>any> { (...args:Parameters<T>):ReturnType<T>|undefined; cancel():void; flush():ReturnType<T>|undefined; pending():boolean; }
export declare function throttle<T extends (...args:any[])=>any>(fn:T,wait?:number,options?:{leading?:boolean;trailing?:boolean}):ThrottledFunction<T>;
export declare function withTimeout<T>(value:T|PromiseLike<T>,ms:number,options?:{signal?:AbortSignal;message?:string}):Promise<Awaited<T>>;

export * from './util-foundation';
