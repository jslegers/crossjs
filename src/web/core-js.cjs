'use strict';
/**
 * Compatibility entry for the former Web core-js bundle.
 * ECMAScript polyfills are owned by the ES domain; Web APIs are implemented
 * by CrossJS's native-first Web modules and installed through web/install.
 */
var es = require('../es/core-js.cjs');
module.exports = {
  detect: es.detect,
  install: function install(target) { return es.install(target); },
  version: es.version
};
