'use strict';
const { secureRandomBytes } = require('./crypto.cjs');
const { DEFAULT_ALPHABET, customRandom } = require('../shared/random.cjs');
/**
 * Host-bound secure random identifier helpers.
 * @publicApi
 * @module util.random
 */
function secureBytes(n) {
  if (typeof globalThis !== 'undefined' && globalThis.crypto && typeof globalThis.crypto.getRandomValues === 'function') {
    return secureRandomBytes(n, globalThis.crypto);
  }
  if (typeof require === 'function') return require('node:crypto').randomBytes(n);
  throw new Error('Secure random source unavailable');
}
function customAlphabet(alphabet, size = 21) {
  return customRandom(secureBytes, alphabet, size);
}
function nanoid(size = 21) {
  return customAlphabet(DEFAULT_ALPHABET, size)();
}
module.exports = { DEFAULT_ALPHABET, secureBytes, customRandom, customAlphabet, nanoid };
