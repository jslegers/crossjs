/**
 * Native Node.js crypto API passthrough.
 *
 * Node's crypto module is already a native cryptographic provider. Keep its
 * return types, callbacks, errors, constants and full API surface unchanged.
 * For the cross-runtime Web Crypto contract use crossjs/util/crypto or
 * crossjs/web/webcrypto and inject node:crypto.webcrypto explicitly.
 * @module node.crypto
 * @publicApi
 */
'use strict';
module.exports = require('node:crypto');
