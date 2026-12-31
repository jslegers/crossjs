export declare function detect(target?: any): boolean;
export declare function install(target?: any): any;
export declare function toSpliced<T>(receiver: ArrayLike<T>, start: number, deleteCount?: number, ...items: T[]): T[];
declare const api: { detect: typeof detect; install: typeof install; toSpliced: typeof toSpliced };
export default api;
