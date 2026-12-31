/** Explicitly unavailable Node timer promise helpers for browser and worker runtimes. */
'use strict';
function unavailable(name) { return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
const scheduler = Object.freeze({ wait: unsupported('scheduler.wait'), yield: unsupported('scheduler.yield') });
module.exports = { setTimeout: unsupported('setTimeout'), setImmediate: unsupported('setImmediate'),
  setInterval: unsupported('setInterval'), scheduler };
