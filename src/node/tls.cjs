/**
 * Native Node.js tls API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.tls
 * @publicApi
 */
'use strict';
module.exports = require('node:tls');
