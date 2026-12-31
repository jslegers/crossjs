/**
 * Native Node.js http API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.http
 * @publicApi
 */
'use strict';
module.exports = require('node:http');
