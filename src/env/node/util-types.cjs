/**
 * Canonical Node host provider for V8-backed util/types predicates.
 *
 * This provider exposes the native Node implementation unchanged. The browser
 * and worker unavailable-operation surface remains a separate compat facade.
 * @module env.node.util.types
 */
'use strict';
module.exports = require('node:util/types');
