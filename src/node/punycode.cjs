/**
 * Cross-platform Punycode compatibility API (RFC 3492).
 * Uses CrossJS-owned code rather than the deprecated node:punycode built-in.
 * @module node.punycode
 * @publicApi
 */
'use strict';
module.exports = require('./punycode-core.cjs');
