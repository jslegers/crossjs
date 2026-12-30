'use strict';

/**
 * Structured asynchronous lifecycle and cancellation coordinator.
 * This Node.js utility is available through the dedicated util/destructible
 * subpath so importing the cross-platform util aggregate remains browser-safe.
 * @publicApi
 * @class Destructible
 * @module util.destructible
 * @param {Function} [tracer] Optional trace callback.
 * @param {number} [timeout=1000] Scram timeout in milliseconds.
 * @param {object} [options] Lifecycle options.
 * @param {string} id Unique lifecycle identifier.
 * @returns {Destructible}
 * @example
 * const lifecycle = new Destructible('server');
 * lifecycle.destruct(() => server.close());
 * await lifecycle.promise;
 */
const Destructible = require('./destructible/destructible.cjs');
module.exports = Destructible;
module.exports.Destructible = Destructible;
