'use strict';
/**
 * Opt-in access to the vendored core-js 3.51.0 global bundle (MIT, see vendor/LICENSE).
 * Loading this module changes nothing; install() patches the current realm's globals.
 */
function install() {
  require('./vendor/minified.js');
  return globalThis;
}
module.exports = { install: install, version: '3.51.0' };
