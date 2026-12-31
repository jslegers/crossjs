export declare const version: string;
export declare const ucs2: { decode(value: string): never; encode(value: number[]): never };
export declare function decode(value: string): never;
export declare function encode(value: string): never;
export declare function toASCII(value: string): never;
export declare function toUnicode(value: string): never;
declare const api: { version: string; ucs2: typeof ucs2 };
export default api;
