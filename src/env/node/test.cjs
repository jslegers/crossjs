/**
 * Canonical Node host provider for the native test runner API.
 *
 * This provider exposes node:test unchanged; browser and worker consumers
 * remain on the separate explicit unavailable facade.
 * @module env.node.test
 */
'use strict';
module.exports = require('node:test');
