'use strict';
/**
 * Compatibility entry for the former Web core-js bundle.
 * ECMAScript polyfills are owned by the ES domain; Web APIs are implemented
 * by CrossJS's native-first Web modules and installed through web/install.
 */
var es = require('../es/core-js.cjs');
module.exports = {
  install: function install() { es.install(); return globalThis; },
  version: es.version
};
