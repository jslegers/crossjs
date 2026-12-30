/**
 * Native Node.js stream/promises API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.stream.promises
 * @publicApi
 */
'use strict';
module.exports = require('node:stream/promises');
