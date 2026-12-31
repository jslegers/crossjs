/** Explicitly unavailable deprecated Node sys alias for browser runtimes. */
'use strict';
function unavailable(name) { return Object.assign(new Error('sys.' + name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
const names = Object.freeze(['inspect', 'format', 'debug', 'error', 'puts', 'print', 'log', 'inherits']);
module.exports = new Proxy({}, {
  get: function (_target, key) { if (key === 'then') return undefined; return unsupported(String(key)); },
  ownKeys: function () { return names.slice(); },
  getOwnPropertyDescriptor: function (_target, key) {
    if (!names.includes(key)) return undefined;
    return { configurable: true, enumerable: true, writable: true, value: unsupported(String(key)) };
  }
});
