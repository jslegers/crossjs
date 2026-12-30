/** Explicitly unavailable native node.js performance measurement and event-loop instrumentation api passthrough. for browser and worker runtimes. */
'use strict';
module.exports = require('./unavailable-module.cjs').createUnavailableModule('node:perf_hooks');
