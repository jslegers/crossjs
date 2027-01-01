export declare function detect(target?: { Object?: { hasOwn?: unknown } }): boolean;
export declare function install(target?: any): any;
export declare function hasOwn(object: object, key: PropertyKey): boolean;
declare const api: { detect: typeof detect; install: typeof install; hasOwn: typeof hasOwn };
export default api;
