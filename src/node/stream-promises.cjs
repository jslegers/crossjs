/**
 * Native Node.js stream promise utilities passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.stream_promises
 * @publicApi
 */
'use strict';
module.exports = require('node:stream/promises');
