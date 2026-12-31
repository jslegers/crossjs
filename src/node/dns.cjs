/**
 * Native Node.js dns API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.dns
 * @publicApi
 */
'use strict';
module.exports = require('node:dns');
