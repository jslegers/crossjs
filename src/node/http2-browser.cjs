/** Explicitly unavailable native node.js http/2 client and server api passthrough. for browser and worker runtimes. */
'use strict';
module.exports = require('./unavailable-module.cjs').createUnavailableModule('node:http2');
