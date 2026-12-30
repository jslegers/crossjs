// GENERATED from src/node/crypto.cjs by scripts/generate-esm.cjs. Do not edit.
import * as __node_crypto from 'node:crypto';
const module = { exports: {} };
(function (module, exports) {
/**
 * Native-first Node.js crypto compatibility adapter.
 *
 * Uses the host's node:crypto implementation when available and exposes a
 * small Web Crypto fallback for secure random values and UUIDs. Operations
 * without a secure equivalent are reported as unavailable.
 * @module node.crypto
 * @publicApi
 */

var nativeCrypto = null;
try { nativeCrypto = __node_crypto; }
catch (_) {}

function webCrypto() {
  if (typeof globalThis !== 'undefined' && globalThis.crypto) return globalThis.crypto;
  return nativeCrypto && nativeCrypto.webcrypto || null;
}
function asBytes(value) {
  if (value instanceof Uint8Array) return value;
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  throw new TypeError('Expected an ArrayBuffer or ArrayBufferView');
}
function randomBytes(size, callback) {
  if (!Number.isSafeInteger(size) || size < 0) throw new RangeError('size must be a non-negative safe integer');
  if (nativeCrypto && typeof nativeCrypto.randomBytes === 'function') return nativeCrypto.randomBytes(size, callback);
  var crypto = webCrypto();
  if (!crypto || typeof crypto.getRandomValues !== 'function') throw unavailable('randomBytes');
  var out = new Uint8Array(size);
  for (var offset = 0; offset < size; offset += 65536) crypto.getRandomValues(out.subarray(offset, Math.min(size, offset + 65536)));
  if (typeof callback === 'function') { Promise.resolve().then(function () { callback(null, out); }); return; }
  return out;
}
function randomFillSync(buffer, offset, size) {
  if (nativeCrypto && typeof nativeCrypto.randomFillSync === 'function') return nativeCrypto.randomFillSync(buffer, offset, size);
  var bytes = asBytes(buffer);
  offset = offset === undefined ? 0 : offset;
  size = size === undefined ? bytes.byteLength - offset : size;
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(size) || offset < 0 || size < 0 || offset + size > bytes.byteLength) throw new RangeError('Invalid random fill range');
  var crypto = webCrypto();
  if (!crypto || typeof crypto.getRandomValues !== 'function') throw unavailable('randomFillSync');
  for (var i = offset; i < offset + size; i += 65536) crypto.getRandomValues(bytes.subarray(i, Math.min(offset + size, i + 65536)));
  return buffer;
}
function randomUUID(options) {
  if (nativeCrypto && typeof nativeCrypto.randomUUID === 'function') return nativeCrypto.randomUUID(options);
  var crypto = webCrypto();
  if (crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  var bytes = randomBytes(16);
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  var hex = Array.prototype.map.call(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  return hex.slice(0,8)+'-'+hex.slice(8,12)+'-'+hex.slice(12,16)+'-'+hex.slice(16,20)+'-'+hex.slice(20);
}
function timingSafeEqual(a, b) {
  if (nativeCrypto && typeof nativeCrypto.timingSafeEqual === 'function') return nativeCrypto.timingSafeEqual(a, b);
  throw unavailable('timingSafeEqual', 'native Node.js crypto support');
}
function unavailable(name, requirement) {
  var error = new Error(name + ' requires ' + (requirement || 'native Node.js crypto or Web Crypto support'));
  error.code = 'ERR_CRYPTO_UNAVAILABLE';
  return error;
}
var fallback = {
  randomBytes: randomBytes,
  randomFillSync: randomFillSync,
  randomUUID: randomUUID,
  timingSafeEqual: timingSafeEqual,
  webcrypto: webCrypto(),
  getRandomValues: function (view) {
    var crypto = webCrypto();
    if (!crypto || typeof crypto.getRandomValues !== 'function') throw unavailable('getRandomValues');
    return crypto.getRandomValues(view);
  },
  subtle: webCrypto() && webCrypto().subtle || null,
  getCrypto: webCrypto,
  isNative: !!nativeCrypto
};
module.exports = Object.assign({}, nativeCrypto || {}, fallback);
})(module, module.exports);

export default module.exports;
export const { randomBytes, randomFillSync, randomUUID, timingSafeEqual, webcrypto, subtle, getCrypto, getRandomValues, isNative } = module.exports;
