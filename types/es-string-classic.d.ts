export declare function detect(global: any): boolean;
export declare function install(global: any): void;
export declare function fromCodePoint(...codePoints:number[]):string;
export declare const methods: Record<string,Function>;
declare const api: {detect:typeof detect;install:typeof install;fromCodePoint:typeof fromCodePoint;methods:typeof methods};
export default api;
