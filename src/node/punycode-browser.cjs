/** Explicitly unavailable deprecated Node punycode built-in for browser runtimes. */
'use strict';
function unavailable(name) { return Object.assign(new Error('punycode.' + name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
module.exports = { version: 'unavailable', ucs2: Object.freeze({ decode: unsupported('ucs2.decode'), encode: unsupported('ucs2.encode') }),
  decode: unsupported('decode'), encode: unsupported('encode'), toASCII: unsupported('toASCII'), toUnicode: unsupported('toUnicode') };
