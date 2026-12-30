// GENERATED from src/util/crypto.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Shared adapters for host-provided Web Crypto; CrossJS does not implement cryptographic algorithms.
 * @publicApi
 * @module util.crypto
 */
/**
 * Resolve a host-provided Web Crypto provider with secure random support.
 * @publicApi
 * @module util.crypto
 * @function getCryptoProvider
 * @param {Crypto} [provider]
 * @returns {Crypto}
 */
function getCryptoProvider(provider) {
  const crypto = provider || (typeof globalThis !== 'undefined' && globalThis.crypto);
  if (!crypto || typeof crypto.getRandomValues !== 'function') throw new Error('Secure Web Crypto provider is unavailable');
  return crypto;
}
/**
 * Fill a new byte array using the host's cryptographically secure random source.
 * @publicApi
 * @module util.crypto
 * @function secureRandomBytes
 * @param {number} length
 * @param {Crypto} [provider]
 * @returns {Uint8Array}
 */
function secureRandomBytes(length, provider) {
  if (!Number.isSafeInteger(length) || length < 0) throw new RangeError('length must be a non-negative safe integer');
  return getCryptoProvider(provider).getRandomValues(new Uint8Array(length));
}
/**
 * Create a small adapter exposing native Web Crypto random and UUID operations.
 * @publicApi
 * @module util.crypto
 * @function createCryptoAdapter
 * @param {Crypto} [provider]
 * @returns {object}
 */
function createCryptoAdapter(provider) {
  const crypto = getCryptoProvider(provider);
  return {
    subtle: crypto.subtle || null,
    getRandomValues(array) {
      if (!ArrayBuffer.isView(array) || array instanceof DataView) throw new TypeError('Expected an integer typed array');
      return crypto.getRandomValues(array);
    },
    randomUUID() {
      if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
      const bytes = secureRandomBytes(16, crypto);
      bytes[6] = (bytes[6] & 15) | 64;
      bytes[8] = (bytes[8] & 63) | 128;
      const hex = Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
      return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
    }
  };
}
/**
 * Create an adapter that requires the provider's native SubtleCrypto implementation.
 * @publicApi
 * @module util.crypto
 * @function createCrypto
 * @param {Crypto} [provider]
 * @returns {object}
 */
function createCrypto(provider) {
  const crypto = getCryptoProvider(provider);
  if (!crypto.subtle) throw new Error('Web Crypto SubtleCrypto is unavailable; provide a Crypto provider');
  return createCryptoAdapter(crypto);
}
module.exports = { getCryptoProvider, secureRandomBytes, createCryptoAdapter, createCrypto };
})(module, module.exports);

export default module.exports;
export const { getCryptoProvider, secureRandomBytes, createCryptoAdapter, createCrypto } = module.exports;
