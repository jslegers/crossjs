'use strict';
/**
 * Opt-in access to the vendored core-js 3.51.0 es bundle (MIT). It does not add Temporal, Intl or Proxy.
 * Loading this module changes nothing; install() patches the current realm's globals.
 */
function install() {
  require('./vendor/core-js/core-js.js');
  return globalThis;
}
module.exports = { install: install, version: '3.51.0' };
