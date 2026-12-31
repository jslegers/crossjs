/**
 * Native Node.js worker_threads API passthrough.
 * Browser and worker consumers receive the explicitly scoped Web Worker facade.
 * @module node.worker_threads
 * @publicApi
 */
'use strict';
module.exports = require('node:worker_threads');
