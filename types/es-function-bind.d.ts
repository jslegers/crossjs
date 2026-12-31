export declare function detect(global: any): boolean;
export declare function install(global: any): void;
export declare function bind<T extends Function>(this:T,thisArg:unknown,...args:unknown[]):T;
declare const api: {detect:typeof detect;install:typeof install;bind:typeof bind};
export default api;
