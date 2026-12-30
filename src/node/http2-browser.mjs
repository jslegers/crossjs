/**
 * Explicitly unavailable Node HTTP/2 session and server APIs for browser and worker runtimes.
 * @module node.http2-browser
 */
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function http2Unavailable() { throw unavailable(name); }; }
export const connect = unsupported('connect');
export const createServer = unsupported('createServer');
export const createSecureServer = unsupported('createSecureServer');
export const getDefaultSettings = unsupported('getDefaultSettings');
export const getPackedSettings = unsupported('getPackedSettings');
export const getUnpackedSettings = unsupported('getUnpackedSettings');
export const constants = Object.freeze({});
export const sensitiveHeaders = undefined;
export const maxSessionMemory = undefined;
export class Http2ServerRequest { constructor() { throw unavailable('Http2ServerRequest'); } }
export class Http2ServerResponse { constructor() { throw unavailable('Http2ServerResponse'); } }
export class Http2Session { constructor() { throw unavailable('Http2Session'); } }
export class ClientHttp2Session { constructor() { throw unavailable('ClientHttp2Session'); } }
export class ServerHttp2Session { constructor() { throw unavailable('ServerHttp2Session'); } }
export class Http2Stream { constructor() { throw unavailable('Http2Stream'); } }
export class Http2Server { constructor() { throw unavailable('Http2Server'); } }
const api = { connect, createServer, createSecureServer, getDefaultSettings, getPackedSettings,
  getUnpackedSettings, constants, sensitiveHeaders, maxSessionMemory, Http2ServerRequest,
  Http2ServerResponse, Http2Session, ClientHttp2Session, ServerHttp2Session, Http2Stream, Http2Server };
export default api;
