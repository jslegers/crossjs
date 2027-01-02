/**
 * Native Node.js operating-system compatibility adapter.
 *
 * Exposes the complete host OS API without synthesizing machine information.
 * @module node.os
 * @publicApi
 */
'use strict';

// OS facts and capabilities must come from the actual host, never guessed fallbacks.
module.exports = require('../env/node/os.cjs');
