/**
 * Native Node.js dgram API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.dgram
 * @publicApi
 */
'use strict';
module.exports = require('node:dgram');
