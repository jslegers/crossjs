/**
 * Native Node.js zlib API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.zlib
 * @publicApi
 */
'use strict';
module.exports = require('node:zlib');
