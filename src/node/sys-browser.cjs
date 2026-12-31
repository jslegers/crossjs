/** Explicitly unavailable deprecated Node sys alias for browser runtimes. */
'use strict';
function unavailable(name) { return Object.assign(new Error('sys.' + name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
module.exports = new Proxy({}, { get: function (_target, key) { if (key === 'then') return undefined; return unsupported(String(key)); } });
