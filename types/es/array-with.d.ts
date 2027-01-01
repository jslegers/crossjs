export declare function detect(target?: any): boolean;
export declare function install(target?: any): any;
export declare function withIndex<T>(receiver: ArrayLike<T>, index: number, value: T): T[];
declare const api: { detect: typeof detect; install: typeof install; withIndex: typeof withIndex };
export default api;
