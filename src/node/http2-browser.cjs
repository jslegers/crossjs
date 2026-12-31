/**
 * Explicitly unavailable Node HTTP/2 session and server APIs for browser and worker runtimes.
 * @module node.http2-browser
 */
'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function http2Unavailable() { throw unavailable(name); }; }
const classes = ['Http2ServerRequest', 'Http2ServerResponse', 'Http2Session',
  'ClientHttp2Session', 'ServerHttp2Session', 'Http2Stream', 'Http2Server'];
const api = {
  connect: unsupported('connect'),
  createServer: unsupported('createServer'),
  createSecureServer: unsupported('createSecureServer'),
  getDefaultSettings: unsupported('getDefaultSettings'),
  getPackedSettings: unsupported('getPackedSettings'),
  getUnpackedSettings: unsupported('getUnpackedSettings'),
  constants: Object.freeze({}),
  sensitiveHeaders: undefined,
  maxSessionMemory: undefined
};
for (const name of classes) api[name] = class { constructor() { throw unavailable(name); } };
module.exports = api;
