export declare function detect(target?: any): boolean;
export declare function install(target?: any): any;
export declare function toSorted<T>(receiver: ArrayLike<T>, compareFn?: (a: T, b: T) => number): T[];
declare const api: { detect: typeof detect; install: typeof install; toSorted: typeof toSorted };
export default api;
