'use strict';
/**
 * Create a thin adapter over a native Web Crypto provider.
 * This module does not implement cryptographic primitives; algorithm availability,
 * secure-context requirements, and key support are defined by the host provider.
 * @function createCrypto
 * @publicApi
 * @param {Crypto} [provider=globalThis.crypto] Native provider.
 * @returns {{subtle: SubtleCrypto, getRandomValues: Function, randomUUID: Function}} Adapter.
 */
const { createCrypto } = require('../crypto.cjs');
module.exports = { createCrypto };
