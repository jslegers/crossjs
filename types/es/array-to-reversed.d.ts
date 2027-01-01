export declare function detect(target?: any): boolean;
export declare function install(target?: any): any;
export declare function toReversed<T>(receiver: ArrayLike<T>): T[];
declare const api: { detect: typeof detect; install: typeof install; toReversed: typeof toReversed };
export default api;
