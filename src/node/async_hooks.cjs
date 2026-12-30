/**
 * Native Node.js asynchronous context and lifecycle hooks API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.async_hooks
 * @publicApi
 */
'use strict';
module.exports = require('node:async_hooks');
