export declare function detect(global: any): boolean;
export declare function install(global: any): void;
export declare function assign<T extends object>(target:T,...sources:unknown[]):T;
export declare function is(x:unknown,y:unknown):boolean;
export declare function keys(value:object):string[];
export declare function values<T>(value:Record<string,T>):T[];
export declare function entries<T>(value:Record<string,T>):[string,T][];
declare const api: {detect:typeof detect;install:typeof install;assign:typeof assign;is:typeof is;keys:typeof keys;values:typeof values;entries:typeof entries};
export default api;
