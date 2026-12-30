'use strict';
/** Backward-compatible runtime facade over the shared util Crypto adapter. @publicApi */
const { createCrypto } = require('../crypto.cjs');
module.exports = { createCrypto };
