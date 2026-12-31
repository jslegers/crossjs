export function stringify(value: Record<string, unknown>, separator?: string, equals?: string, options?: {encodeURIComponent?: (value: string) => string}): string;
export const encode: typeof stringify;
export function parse(value: string, separator?: string, equals?: string, options?: {maxKeys?: number; decodeURIComponent?: (value: string) => string}): Record<string, string | string[]>;
export const decode: typeof parse;
export function escape(value: string): string;
export function unescape(value: string): string;
declare const querystring: {stringify: typeof stringify; encode: typeof encode; parse: typeof parse; decode: typeof decode; escape: typeof escape; unescape: typeof unescape};
export default querystring;
