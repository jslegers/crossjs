export declare function detect(target?: { String?: { prototype?: { replaceAll?: unknown } } }): boolean;
export declare function install(target?: any): any;
export declare function replaceAll(receiver: string, searchValue: string | RegExp, replaceValue: string | ((...args: any[]) => string)): string;
declare const api: { detect: typeof detect; install: typeof install; replaceAll: typeof replaceAll };
export default api;
