// GENERATED from src/util/bytes.cjs by scripts/generate-esm.cjs. Do not edit.
import _____shared_bytes from '../shared/bytes.mjs';
const module = { exports: {} };
(function (module, exports) {
/**
 * Public compatibility facade backed by layerless byte primitives.
 * @publicApi
 * @module util.bytes
 */
const shared = _____shared_bytes;
/**
 * Convert an ArrayBuffer or view to a byte view without copying.
 * @publicApi
 * @module util.bytes
 * @function toUint8Array
 */
const toUint8Array = shared.toUint8Array;
/**
 * Concatenate byte buffers and views into one newly allocated byte array.
 * @publicApi
 * @module util.bytes
 * @function concatUint8Arrays
 */
const concatUint8Arrays = shared.concatUint8Arrays;
/**
 * Encode bytes as standard or URL-safe Base64.
 * @publicApi
 * @module util.bytes
 * @function encodeBase64
 * @param {ArrayBuffer|ArrayBufferView} value
 * @param {{urlSafe?:boolean,padding?:boolean}} [options]
 * @returns {string}
 */
const encodeBase64 = shared.encodeBase64;
/**
 * Decode standard or URL-safe Base64 into bytes. Missing padding is accepted.
 * @publicApi
 * @module util.bytes
 * @function decodeBase64
 * @param {string} value
 * @param {{urlSafe?:boolean}} [options]
 * @returns {Uint8Array}
 */
const decodeBase64 = shared.decodeBase64;
module.exports = { toUint8Array, concatUint8Arrays, encodeBase64, decodeBase64 };
})(module, module.exports);

export default module.exports;
export const { toUint8Array, concatUint8Arrays, encodeBase64, decodeBase64 } = module.exports;
