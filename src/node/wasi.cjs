/**
 * Native Node.js WASI runtime API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.wasi
 * @publicApi
 */
'use strict';
module.exports = require('node:wasi');
