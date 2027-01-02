// GENERATED from src/util/random.cjs by scripts/generate-esm.cjs. Do not edit.
import * as __node_crypto from 'node:crypto';
import ____crypto from './crypto.mjs';
import _____shared_random from '../shared/random.mjs';
const module = { exports: {} };
(function (module, exports) {
const { secureRandomBytes } = ____crypto;
const { DEFAULT_ALPHABET, customRandom } = _____shared_random;
/**
 * Host-bound secure random identifier helpers.
 * @publicApi
 * @module util.random
 */
function secureBytes(n) {
  if (typeof globalThis !== 'undefined' && globalThis.crypto && typeof globalThis.crypto.getRandomValues === 'function') {
    return secureRandomBytes(n, globalThis.crypto);
  }
  if (typeof require === 'function') return __node_crypto.randomBytes(n);
  throw new Error('Secure random source unavailable');
}
function customAlphabet(alphabet, size = 21) {
  return customRandom(secureBytes, alphabet, size);
}
function nanoid(size = 21) {
  return customAlphabet(DEFAULT_ALPHABET, size)();
}
module.exports = { DEFAULT_ALPHABET, secureBytes, customRandom, customAlphabet, nanoid };
})(module, module.exports);

export default module.exports;
export const { DEFAULT_ALPHABET, secureBytes, customRandom, customAlphabet, nanoid } = module.exports;
