/**
 * Native Node.js operating-system compatibility facade.
 *
 * The host provider is owned by env; this legacy public path is retained for
 * package and source consumers.
 * @module node.os
 * @publicApi
 */
'use strict';
module.exports = require('../env/node/os.cjs');
