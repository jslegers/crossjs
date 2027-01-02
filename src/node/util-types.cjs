/**
 * Native Node.js util/types API passthrough.
 * Browser and worker consumers receive explicit unavailable-operation errors.
 * @module node.util.types
 * @publicApi
 */
'use strict';
module.exports = require('../env/node/util-types.cjs');
