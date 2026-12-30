/**
 * Native Node.js HTTP/2 client and server API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.http2
 * @publicApi
 */
'use strict';
module.exports = require('node:http2');
