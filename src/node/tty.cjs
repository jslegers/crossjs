/**
 * Native Node.js tty API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.tty
 * @publicApi
 */
'use strict';
module.exports = require('node:tty');
