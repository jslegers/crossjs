/** Browser URL primitives with explicit Node-only URL helper boundaries. */
'use strict';
function unavailable(name) {
  return Object.assign(new Error('url.' + name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
const URLCtor = typeof URL === 'function' ? URL : undefined;
const URLSearchParamsCtor = typeof URLSearchParams === 'function' ? URLSearchParams : undefined;
const api = {
  URL: URLCtor,
  URLSearchParams: URLSearchParamsCtor,
  Url: unsupported('Url'),
  parse: unsupported('parse'),
  resolve: unsupported('resolve'),
  resolveObject: unsupported('resolveObject'),
  format: unsupported('format'),
  domainToASCII: unsupported('domainToASCII'),
  domainToUnicode: unsupported('domainToUnicode'),
  pathToFileURL: unsupported('pathToFileURL'),
  fileURLToPath: unsupported('fileURLToPath'),
  urlToHttpOptions: unsupported('urlToHttpOptions')
};
module.exports = api;
