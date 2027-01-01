export declare function detect(target?: any): boolean;
export declare function install(target?: any): any;
export declare function promiseTry<T>(callback: () => T | PromiseLike<T>): Promise<Awaited<T>>;
declare const api: { detect: typeof detect; install: typeof install; promiseTry: typeof promiseTry };
export default api;
