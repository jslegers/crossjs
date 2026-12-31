/**
 * Native Node.js fs/promises API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.fs.promises
 * @publicApi
 */
'use strict';
module.exports = require('node:fs/promises');
