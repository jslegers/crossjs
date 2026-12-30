/**
 * Native Node.js virtual-machine contexts and module evaluation API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.vm
 * @publicApi
 */
'use strict';
module.exports = require('node:vm');
