'use strict';

/**
 * Structured asynchronous lifecycle and cancellation coordinator.
 * @deprecated Import from `crossjs/util/bigeasy`.
 * @publicApi
 * @class Destructible
 * @module util.destructible
 * @param {Function} [tracer] Optional trace callback.
 * @param {number} [timeout=1000] Scram timeout in milliseconds.
 * @param {object} [options] Lifecycle options.
 * @param {string} id Unique lifecycle identifier.
 * @returns {Destructible}
 * @example
 * const { Destructible } = require('crossjs/util/bigeasy');
 */
const Destructible = require('./bigeasy/destructible/destructible.cjs');
module.exports = Destructible;
module.exports.Destructible = Destructible;
