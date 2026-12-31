/** Public declarations for crossjs/web/array. */
export declare function arrayAt<T>(receiver: ArrayLike<T>, index: number): T | undefined;
export declare function arrayToReversed<T>(receiver: ArrayLike<T>): T[];
export declare function arrayToSorted<T>(receiver: ArrayLike<T>, compareFn?: (a: T, b: T) => number): T[];
export declare function arrayToSpliced<T>(receiver: ArrayLike<T>, start: number, deleteCount?: number, ...items: T[]): T[];
export declare function arrayWithIndex<T>(receiver: ArrayLike<T>, index: number, value: T): T[];
export declare const arrayClassicMethods: Readonly<Record<string, Function>>;
export declare const arrayClassicStaticMethods: Readonly<Record<string, Function>>;
