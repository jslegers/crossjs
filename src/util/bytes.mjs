// GENERATED from src/util/bytes.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Cross-component byte utilities. Preserve byte offsets for views and share
 * one conversion/concatenation implementation across platform adapters.
 */
function toUint8Array(value) {
  if (value instanceof Uint8Array) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  throw new TypeError('Expected an ArrayBuffer or ArrayBuffer view');
}
function concatUint8Arrays(chunks) {
  const views = Array.from(chunks, toUint8Array);
  const total = views.reduce((size, chunk) => size + chunk.byteLength, 0);
  const result = new Uint8Array(total);
  let offset = 0;
  for (const chunk of views) { result.set(chunk, offset); offset += chunk.byteLength; }
  return result;
}

/**
 * Encode bytes as standard or URL-safe Base64.
 * @publicApi
 * @module util.bytes
 * @function encodeBase64
 * @param {ArrayBuffer|ArrayBufferView} value
 * @param {{urlSafe?:boolean,padding?:boolean}} [options]
 * @returns {string}
 */
function encodeBase64(value, options = {}) {
  const input = toUint8Array(value);
  const alphabet = options.urlSafe
    ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
    : 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const padded = options.padding !== false;
  let output = '';
  for (let i = 0; i < input.length; i += 3) {
    const a = input[i], hasB = i + 1 < input.length, hasC = i + 2 < input.length;
    const b = hasB ? input[i + 1] : 0, c = hasC ? input[i + 2] : 0;
    output += alphabet[a >> 2];
    output += alphabet[((a & 3) << 4) | (b >> 4)];
    output += hasB ? alphabet[((b & 15) << 2) | (c >> 6)] : (padded ? '=' : '');
    output += hasC ? alphabet[c & 63] : (padded ? '=' : '');
  }
  return output;
}

/**
 * Decode standard or URL-safe Base64 into bytes. Missing padding is accepted.
 * @publicApi
 * @module util.bytes
 * @function decodeBase64
 * @param {string} value
 * @param {{urlSafe?:boolean}} [options]
 * @returns {Uint8Array}
 */
function decodeBase64(value, options = {}) {
  let input = String(value);
  if (options.urlSafe) input = input.replace(/-/g, '+').replace(/_/g, '/');
  const padding = input.match(/=+$/);
  if (padding) {
    if (padding[0].length > 2 || input.length % 4 !== 0) throw new TypeError('Invalid Base64 data');
    input = input.slice(0, -padding[0].length);
  }
  if (input.length % 4 === 1 || /[^A-Za-z0-9+/]/.test(input)) throw new TypeError('Invalid Base64 data');
  const output = new Uint8Array(Math.floor(input.length * 3 / 4));
  let offset = 0, buffer = 0, bits = 0;
  for (let i = 0; i < input.length; i++) {
    buffer = ((buffer << 6) | 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.indexOf(input[i])) & 0xffffff;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      output[offset++] = (buffer >> bits) & 255;
    }
  }
  return output.subarray(0, offset);
}
module.exports = { toUint8Array, concatUint8Arrays, encodeBase64, decodeBase64 };
})(module, module.exports);

export default module.exports;
export const { toUint8Array, concatUint8Arrays, encodeBase64, decodeBase64 } = module.exports;
