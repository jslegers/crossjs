/**
 * Cross-platform Punycode compatibility API (RFC 3492).
 * Uses CrossJS-owned code rather than the deprecated node:punycode built-in.
 * @module node.punycode
 * @publicApi
 */
import api from './punycode-core.cjs';
export const version = api.version;
export const ucs2 = api.ucs2;
export const decode = api.decode;
export const encode = api.encode;
export const toASCII = api.toASCII;
export const toUnicode = api.toUnicode;
export default api;
