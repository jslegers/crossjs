// GENERATED from src/util/crypto.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Shared provider resolution and capability helpers for the Web Crypto API.
 * CrossJS delegates cryptographic primitives to the selected host/provider.
 * @publicApi
 * @module util.crypto
 */
function resolveCryptoProvider(target = (typeof globalThis !== 'undefined' ? globalThis : null), provider) {
  if (provider !== undefined && provider !== null) return getCryptoProvider(provider, target);
  const candidate = target && target.crypto;
  return candidate && typeof candidate.getRandomValues === 'function' ? candidate : null;
}
/**
 * Resolve a Web Crypto provider for a runtime target, preferring an explicit provider.
 * @publicApi
 * @module util.crypto
 * @function resolveCryptoProvider
 * @param {object} [target=globalThis] Runtime target.
 * @param {Crypto} [provider] Explicit provider.
 * @returns {Crypto|null}
 */
function resolveCryptoProvider(target = (typeof globalThis !== 'undefined' ? globalThis : null), provider) {
  if (provider !== undefined && provider !== null) return getCryptoProvider(provider, target);
  const candidate = target && target.crypto;
  return candidate && typeof candidate.getRandomValues === 'function' ? candidate : null;
}
/**
 * Resolve a Crypto provider with a secure random source.
 * @publicApi
 * @module util.crypto
 * @function getCryptoProvider
 */
function getCryptoProvider(provider, target) {
  const crypto = provider || (target !== undefined ? (target && target.crypto) : (typeof globalThis !== 'undefined' && globalThis.crypto));
  if (!crypto || typeof crypto.getRandomValues !== 'function') {
    throw new Error('Secure Web Crypto provider is unavailable');
  }
  return crypto;
}
/**
 * Report provider API capabilities. This reports available operations, not
 * supported algorithms; algorithm support must be tested per provider.
 * @publicApi
 * @module util.crypto
 * @function getCryptoCapabilities
 */
function getCryptoCapabilities(provider, target) {
  const crypto = provider === null ? null : resolveCryptoProvider(target === undefined ? (typeof globalThis !== 'undefined' ? globalThis : null) : target, provider);
  const subtle = crypto && crypto.subtle;
  return Object.freeze({
    available: !!crypto,
    random: !!(crypto && typeof crypto.getRandomValues === 'function'),
    randomUUID: !!(crypto && typeof crypto.randomUUID === 'function'),
    subtle: !!subtle,
    digest: !!(subtle && typeof subtle.digest === 'function'),
    generateKey: !!(subtle && typeof subtle.generateKey === 'function'),
    importKey: !!(subtle && typeof subtle.importKey === 'function'),
    exportKey: !!(subtle && typeof subtle.exportKey === 'function'),
    encrypt: !!(subtle && typeof subtle.encrypt === 'function'),
    decrypt: !!(subtle && typeof subtle.decrypt === 'function'),
    sign: !!(subtle && typeof subtle.sign === 'function'),
    verify: !!(subtle && typeof subtle.verify === 'function'),
    deriveBits: !!(subtle && typeof subtle.deriveBits === 'function'),
    deriveKey: !!(subtle && typeof subtle.deriveKey === 'function'),
    wrapKey: !!(subtle && typeof subtle.wrapKey === 'function'),
    unwrapKey: !!(subtle && typeof subtle.unwrapKey === 'function')
  });
}
/**
 * Fill a new byte array using the provider's cryptographically secure RNG.
 * Web Crypto limits each getRandomValues call to 65,536 bytes; larger requests
 * are safely chunked without weakening the random source.
 * @publicApi
 * @module util.crypto
 * @function secureRandomBytes
 */
function secureRandomBytes(length, provider) {
  if (!Number.isSafeInteger(length) || length < 0) throw new RangeError('length must be a non-negative safe integer');
  const crypto = getCryptoProvider(provider);
  const output = new Uint8Array(length);
  for (let offset = 0; offset < length; offset += 65536) {
    crypto.getRandomValues(output.subarray(offset, Math.min(length, offset + 65536)));
  }
  return output;
}
/**
 * Create a small adapter exposing a selected provider's Web Crypto operations.
 * @publicApi
 * @module util.crypto
 * @function createCryptoAdapter
 */
function createCryptoAdapter(provider) {
  const crypto = getCryptoProvider(provider);
  return Object.freeze({
    provider: crypto,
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
  });
}
/**
 * Create an adapter that requires the provider's native SubtleCrypto API.
 * @publicApi
 * @module util.crypto
 * @function createCrypto
 */
function createCrypto(provider) {
  const crypto = getCryptoProvider(provider);
  if (!crypto.subtle) throw new Error('Web Crypto SubtleCrypto is unavailable; provide a Crypto provider');
  return createCryptoAdapter(crypto);
}
module.exports = { resolveCryptoProvider, getCryptoProvider, getCryptoCapabilities, secureRandomBytes, createCryptoAdapter, createCrypto };
})(module, module.exports);

export default module.exports;
export const { resolveCryptoProvider, getCryptoProvider, getCryptoCapabilities, secureRandomBytes, createCryptoAdapter, createCrypto } = module.exports;
