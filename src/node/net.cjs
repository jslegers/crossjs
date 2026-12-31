/**
 * Native Node.js net API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.net
 * @publicApi
 */
'use strict';
module.exports = require('node:net');
