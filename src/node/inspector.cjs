/**
 * Native Node.js inspector and debugging protocol API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.inspector
 * @publicApi
 */
'use strict';
module.exports = require('node:inspector');
