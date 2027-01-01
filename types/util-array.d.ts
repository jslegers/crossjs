/** Public declarations for crossjs/util/array. */
export declare function groupBy<T,K>(values:Iterable<T>,keyOf:(value:T,index:number)=>K):Map<K,T[]>;
export type ZipRow<T extends readonly Iterable<unknown>[]> = { [K in keyof T]: T[K] extends Iterable<infer Value> ? Value : never };
export declare function zip<T extends readonly Iterable<unknown>[]>(...values:T):Array<ZipRow<T>>;
export declare function zipToObject<K extends PropertyKey,V>(keys:Iterable<K>,values:readonly V[]):Record<K,V|undefined>;
export declare function zipToObject<K extends PropertyKey,V>(keys:Iterable<K>,values:V|((key:K,index:number)=>V)):Record<K,V>;
export declare function sum(values:Iterable<number>,selector?:(value:number,index:number)=>number):number;
export declare function mean(values:Iterable<number>):number|null;
export declare function first<T>(values:Iterable<T>,fallback?:T):T|undefined;
export declare function last<T>(values:Iterable<T>,fallback?:T):T|undefined;
export declare function unique<T,K=T>(values:Iterable<T>,key?:(value:T)=>K):T[];
export declare function compact<T>(values:Iterable<T>):T[];
export declare function cluster<T>(values:Iterable<T>,size?:number):T[][];
export declare function chunkBy<T>(values:Iterable<T>,append:(current:T[],value:T)=>boolean):T[][];
export declare function range(start:number,end?:number,step?:number):IterableIterator<number>;
export declare function select<T,U>(values:Iterable<T>,mapper:(value:T,index:number)=>U,filter?:(value:T,index:number)=>unknown):U[];
export declare function move<T>(values:Iterable<T>,from:number,to:number):T[];
export declare function toggle<T>(values:Iterable<T>,value:T,equals?:(a:T,b:T)=>boolean):T[];
export declare function flatten<T>(values:Iterable<T>,depth?:number):unknown[];
export declare function flatMap<T,U>(values:Iterable<T>,mapper:(value:T,index:number)=>U|U[]):U[];
export declare function tail<T>(values:Iterable<T>):T[];
export declare function sortBy<T>(values:Iterable<T>,selector:keyof T|((value:T)=>unknown)):T[];
export declare function min(values:Iterable<number>):number|null;
export declare function max(values:Iterable<number>):number|null;
export declare function median(values:Iterable<number>):number|null;
export declare function mode<T>(values:Iterable<T>):T|null;
export declare function variance(values:Iterable<number>,options?:{sample?:boolean}):number|null;
export declare function standardDeviation(values:Iterable<number>,options?:{sample?:boolean}):number|null;
export declare function normed(values:Iterable<number>,p?:number):number[];
export declare function rescale(values:Iterable<number>,lower?:number,upper?:number):number[];
export declare function sequentialFill(length:number,start?:number,step?:number):number[];
export declare function toArray<T>(value:Iterable<T>|ArrayLike<T>,offset?:number):T[];
export declare function isArrayLike(value:unknown):value is ArrayLike<unknown>;
export declare function forEach<T>(values:Iterable<T>|ArrayLike<T>,callback:(value:T,index:number,source:Iterable<T>|ArrayLike<T>)=>void,thisArg?:unknown):Iterable<T>|ArrayLike<T>;
export declare function map<T,U>(values:Iterable<T>|ArrayLike<T>,callback:(value:T,index:number,source:Iterable<T>|ArrayLike<T>)=>U,thisArg?:unknown):U[];
export declare function filter<T>(values:Iterable<T>|ArrayLike<T>,callback:(value:T,index:number,source:Iterable<T>|ArrayLike<T>)=>unknown,thisArg?:unknown):T[];
export declare function every<T>(values:Iterable<T>|ArrayLike<T>,callback:(value:T,index:number,source:Iterable<T>|ArrayLike<T>)=>unknown,thisArg?:unknown):boolean;
export declare function some<T>(values:Iterable<T>|ArrayLike<T>,callback:(value:T,index:number,source:unknown)=>unknown,thisArg?:unknown):boolean;
export declare function indexOf<T>(values:Iterable<T>|ArrayLike<T>,value:T,fromIndex?:number):number;
export declare function lastIndexOf<T>(values:Iterable<T>|ArrayLike<T>,value:T,fromIndex?:number):number;
export declare function contains<T>(values:Iterable<T>|ArrayLike<T>,value:T):boolean;
export interface XYSeries<X=number,Y=number>{x:X[]|ArrayLike<X>;y:Y[]|ArrayLike<Y>}
export declare function sortXY<X,Y>(series:XYSeries<X,Y>):XYSeries<X,Y>;
export declare function uniqueXY<X,Y>(series:XYSeries<X,Y>,options?:{keep?:'first'|'last'}):XYSeries<X,Y>;
export declare function closestXY<X extends number,Y>(series:XYSeries<X,Y>,target:number):{x:X;y:Y;index:number}|null;
export declare function filterXY<X,Y>(series:XYSeries<X,Y>,predicate:(x:X,y:Y,index:number)=>unknown):XYSeries<X,Y>;
export declare function maxXY<X,Y extends number>(series:XYSeries<X,Y>):{x:X;y:Y;index:number}|null;
export declare function covarianceXY(series:XYSeries<number,number>,options?:{sample?:boolean}):number|null;
export declare function numSort(a:number,b:number):number;

export declare class Arrays {
  static sort<T>(array:T[], comparator?:((a:T,b:T)=>number)|{compare(a:T,b:T):number}):T[];
  static sort<T>(array:T[], fromIndex:number, comparator?:((a:T,b:T)=>number)|{compare(a:T,b:T):number}):T[];
  static sort<T>(array:T[], fromIndex:number, toIndex?:number, comparator?:((a:T,b:T)=>number)|{compare(a:T,b:T):number}):T[];
  static asList<T>(values:Iterable<T>): import('./util.d.ts').ArrayList<T>;
}

/** Spec-oriented Array algorithms shared by polyfill installers. */
export declare function arrayAt<T>(receiver: ArrayLike<T>, index: number): T | undefined;
export declare function arrayToReversed<T>(receiver: ArrayLike<T>): T[];
export declare function arrayToSorted<T>(receiver: ArrayLike<T>, compareFn?: (a: T, b: T) => number): T[];
export declare function arrayToSpliced<T>(receiver: ArrayLike<T>, start: number, deleteCount?: number, ...items: T[]): T[];
export declare function arrayWithIndex<T>(receiver: ArrayLike<T>, index: number, value: T): T[];
export declare const arrayClassicMethods: Readonly<Record<string, Function>>;
export declare const arrayClassicStaticMethods: Readonly<Record<string, Function>>;
