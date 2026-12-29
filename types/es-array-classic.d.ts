export declare function detect(global: any): boolean;
export declare function install(global: any): void;
export declare const methods: Record<string, Function>;
export declare const staticMethods: Record<string, Function>;
export declare function find<T>(this: ArrayLike<T>, callback: (value:T,index:number,array:ArrayLike<T>)=>unknown, thisArg?:unknown): T|undefined;
export declare function findIndex<T>(this: ArrayLike<T>, callback: (value:T,index:number,array:ArrayLike<T>)=>unknown, thisArg?:unknown): number;
export declare function from<T,U=T>(this: ArrayConstructor, source: ArrayLike<T>|Iterable<T>, mapFn?: (value:T,index:number)=>U, thisArg?:unknown): U[];
export declare function of<T>(this: ArrayConstructor, ...items:T[]): T[];
export default { detect: typeof detect; install: typeof install; methods: typeof methods; staticMethods: typeof staticMethods; find: typeof find; findIndex: typeof findIndex; from: typeof from; of: typeof of };
