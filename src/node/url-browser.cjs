/** Browser URL primitives; standards-based domain handling uses WHATWG URL. */
'use strict';
const punycode = require('./punycode-core.cjs');
function unavailable(name) {
  return Object.assign(new Error('url.' + name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' });
}
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
const URLCtor = typeof URL === 'function' ? URL : undefined;
const URLSearchParamsCtor = typeof URLSearchParams === 'function' ? URLSearchParams : undefined;
function domainToASCII(domain) {
  try { return new URLCtor('http://' + String(domain)).hostname; } catch { return ''; }
}
function domainToUnicode(domain) {
  const ascii = domainToASCII(domain);
  return ascii ? punycode.toUnicode(ascii) : '';
}
module.exports = {
  URL: URLCtor, URLSearchParams: URLSearchParamsCtor,
  Url: unsupported('Url'), parse: unsupported('parse'), resolve: unsupported('resolve'),
  resolveObject: unsupported('resolveObject'), format: unsupported('format'), domainToASCII, domainToUnicode,
  pathToFileURL: unsupported('pathToFileURL'), fileURLToPath: unsupported('fileURLToPath'),
  urlToHttpOptions: unsupported('urlToHttpOptions')
};
