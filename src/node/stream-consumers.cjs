/**
 * Native Node.js stream consumption helpers passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.stream_consumers
 * @publicApi
 */
'use strict';
module.exports = require('node:stream/consumers');
