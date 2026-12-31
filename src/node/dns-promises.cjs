/**
 * Native Node.js dns/promises API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.dns.promises
 * @publicApi
 */
'use strict';
module.exports = require('node:dns/promises');
