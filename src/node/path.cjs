/**
 * Native Node.js path compatibility adapter.
 *
 * Exposes the complete platform-aware Node path API, including posix and win32.
 * @module node.path
 * @publicApi
 */
'use strict';

// This entry point is explicitly a Node adapter. Delegate to the host implementation
// rather than maintaining a subtly divergent reimplementation of path semantics.
module.exports = require('../env/node/path.cjs');
