/**
 * Native Node.js module loader, resolution and registration API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.module
 * @publicApi
 */
'use strict';
module.exports = require('node:module');
