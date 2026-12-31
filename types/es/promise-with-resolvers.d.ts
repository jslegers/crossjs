export interface PromiseWithResolvers<T> { promise: Promise<T>; resolve(value: T | PromiseLike<T>): void; reject(reason?: unknown): void; }
export declare function detect(target?: { Promise?: { withResolvers?: unknown } }): boolean;
export declare function install(target?: any): any;
export declare function withResolvers<T>(PromiseConstructor?: PromiseConstructor): PromiseWithResolvers<T>;
declare const api: { detect: typeof detect; install: typeof install; withResolvers: typeof withResolvers };
export default api;
