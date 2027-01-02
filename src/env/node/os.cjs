/**
 * Canonical Node host provider for native operating-system information.
 *
 * This provider deliberately exposes the host's native node:os module without
 * inventing or normalizing machine facts. Browser/worker metadata remains in
 * the separate compatibility facade.
 * @module env.node.os
 */
'use strict';
module.exports = require('node:os');
