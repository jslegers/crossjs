export declare function detect(target?: { Array?: { prototype?: { at?: unknown } } }): boolean;
export declare function install(target?: any): any;
export declare function uninstall(target?: any): any;
export declare function at<T>(receiver: ArrayLike<T>, index: number): T | undefined;
declare const api: { detect: typeof detect; install: typeof install; uninstall: typeof uninstall; at: typeof at };
export default api;
