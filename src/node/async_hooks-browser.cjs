/** Explicitly unavailable native node.js asynchronous context and lifecycle hooks api passthrough. for browser and worker runtimes. */
'use strict';
module.exports = require('./unavailable-module.cjs').createUnavailableModule('node:async_hooks');
