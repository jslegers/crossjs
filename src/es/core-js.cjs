'use strict';
/**
 * Opt-in access to the vendored core-js 3.51.0 /es bundle (MIT).
 * The bundle patches the current global realm; it cannot target an arbitrary
 * object passed as CrossJS's custom global.
 */
function detect(target) {
  var g = target || (typeof globalThis !== 'undefined' ? globalThis : {});
  return !!g['__core-js_shared__'];
}
function install(target) {
  if (target !== undefined && target !== globalThis) {
    throw new TypeError('core-js bundle can only install into the current globalThis realm');
  }
  require('./vendor/core-js/core-js.js');
  return globalThis;
}
module.exports = { detect: detect, install: install, version: '3.51.0' };
