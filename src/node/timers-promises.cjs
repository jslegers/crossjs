/**
 * Native Node.js timers/promises API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.timers.promises
 * @publicApi
 */
'use strict';
module.exports = require('node:timers/promises');
