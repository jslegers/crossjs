/** Cross-platform Punycode compatibility API (RFC 3492). */
export declare const version: string;
export declare const ucs2: {
  decode(value: string): number[];
  encode(value: number[]): string;
};
export declare function decode(value: string): string;
export declare function encode(value: string): string;
export declare function toASCII(value: string): string;
export declare function toUnicode(value: string): string;
declare const api: {
  version: typeof version;
  ucs2: typeof ucs2;
  decode: typeof decode;
  encode: typeof encode;
  toASCII: typeof toASCII;
  toUnicode: typeof toUnicode;
};
export default api;
