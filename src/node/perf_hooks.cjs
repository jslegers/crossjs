/**
 * Native Node.js performance measurement and event-loop instrumentation API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.perf_hooks
 * @publicApi
 */
'use strict';
module.exports = require('node:perf_hooks');
