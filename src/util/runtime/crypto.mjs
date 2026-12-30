// GENERATED from src/util/runtime/crypto.cjs by scripts/generate-esm.cjs. Do not edit.
import _____crypto from '../crypto.mjs';
const module = { exports: {} };
(function (module, exports) {
/**
 * Create a thin adapter over a native Web Crypto provider.
 * This module does not implement cryptographic primitives; algorithm availability,
 * secure-context requirements, and key support are defined by the host provider.
 * @function createCrypto
 * @publicApi
 * @param {Crypto} [provider=globalThis.crypto] Native provider.
 * @returns {{subtle: SubtleCrypto, getRandomValues: Function, randomUUID: Function}} Adapter.
 */
const { createCrypto } = _____crypto;
module.exports = { createCrypto };
})(module, module.exports);

export default module.exports;
export const { createCrypto } = module.exports;
