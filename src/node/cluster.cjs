/**
 * Native Node.js cluster API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.cluster
 * @publicApi
 */
'use strict';
module.exports = require('node:cluster');
