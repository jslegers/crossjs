/**
 * Native Node.js child_process API passthrough.
 * Browser and worker consumers receive explicit unsupported-operation errors.
 * @module node.child_process
 * @publicApi
 */
'use strict';
module.exports = require('node:child_process');
