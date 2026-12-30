/**
 * Native Node.js repl API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.repl
 * @publicApi
 */
'use strict';
module.exports = require('node:repl');
