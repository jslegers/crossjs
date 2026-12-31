/// <reference types="node" />
/** Exact native Node.js crypto API; no Web Crypto fallback is substituted. */
export * from 'node:crypto';
import * as nativeCrypto from 'node:crypto';
export default nativeCrypto;
