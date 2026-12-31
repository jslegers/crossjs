/**
 * Native Node.js stream API passthrough.
 *
 * In Node, expose the host module unchanged. Browser and worker consumers use
 * the explicitly scoped portable fallback through the package browser export.
 * @module node.stream
 * @publicApi
 */
'use strict';
module.exports = require('node:stream');
