/**
 * Native Node.js legacy domain error-context API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.domain
 * @publicApi
 */
'use strict';
module.exports = require('node:domain');
