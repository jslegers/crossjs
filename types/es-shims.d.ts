/** Modular ECMAScript compatibility shim entry points. */
export type GlobalLike = Record<PropertyKey, any>;
export interface ShimModule { detect(global: GlobalLike): boolean; install(global: GlobalLike): void; }
export declare function arrayFind<T>(this: ArrayLike<T>, callback: (value:T,index:number,array:ArrayLike<T>)=>unknown, thisArg?:unknown): T|undefined;
export declare function arrayFindIndex<T>(this: ArrayLike<T>, callback: (value:T,index:number,array:ArrayLike<T>)=>unknown, thisArg?:unknown): number;
export declare function arrayFrom<T,U=T>(source: ArrayLike<T>|Iterable<T>, mapFn?: (value:T,index:number)=>U, thisArg?:unknown): U[];
export declare function arrayOf<T>(...items:T[]): T[];
export declare const arrayMethods: Record<string, Function>;
export declare const arrayStaticMethods: Record<string, Function>;
export declare function objectAssign<T extends object>(target:T,...sources:unknown[]):T;
export declare function objectIs(x:unknown,y:unknown):boolean;
export declare function objectKeys(value:object):string[];
export declare function objectValues<T>(value:Record<string,T>):T[];
export declare function objectEntries<T>(value:Record<string,T>):[string,T][];
export declare const numberPredicates: Record<'isNaN'|'isFinite'|'isInteger'|'isSafeInteger',(value:unknown)=>boolean>;
export declare const mathFallbacks: Record<string,(...values:number[])=>number>;
export declare function stringFromCodePoint(...codePoints:number[]):string;
export declare const stringMethods: Record<string,Function>;
export declare function functionBind<T extends Function>(this:T,thisArg:unknown,...args:unknown[]):T;
export declare const arrayClassic: ShimModule & {methods:typeof arrayMethods;staticMethods:typeof arrayStaticMethods};
export declare const objectClassic: ShimModule;
export declare const numberMath: ShimModule & {number:typeof numberPredicates;math:typeof mathFallbacks};
export declare const stringClassic: ShimModule & {methods:typeof stringMethods};
export declare const functionBindShim: ShimModule & {bind:typeof functionBind};
