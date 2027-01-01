export declare const version: string;
export declare function detect(target?: any): boolean;
export declare function install(target?: any): any | Promise<any>;
declare const api: { version: string; detect: typeof detect; install: typeof install };
export default api;
