export declare function detect(target?: any): boolean;
export declare function install(target?: any): any;
export declare function groupBy<T, K>(items: Iterable<T>, callback: (item: T, index: number) => K): Map<K, T[]>;
declare const api: { detect: typeof detect; install: typeof install; groupBy: typeof groupBy };
export default api;
