/**
 * Native V8 engine diagnostics, serialization and snapshot API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.v8
 * @publicApi
 */
'use strict';
module.exports = require('node:v8');
