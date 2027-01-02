/**
 * Canonical Node host provider for platform-aware path operations.
 *
 * This provider deliberately exposes the native node:path module, including
 * its host-selected default, posix and win32 APIs, without normalization.
 * @module env.node.path
 */
'use strict';
module.exports = require('node:path');
