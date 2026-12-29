export declare function detect(global: any): boolean;
export declare function install(global: any): void;
export declare const number: { isNaN(value:unknown):boolean; isFinite(value:unknown):boolean; isInteger(value:unknown):boolean; isSafeInteger(value:unknown):boolean };
export declare const math: Record<string,(...values:number[])=>number>;
declare const api: {detect:typeof detect;install:typeof install;number:typeof number;math:typeof math};
export default api;
