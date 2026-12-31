/**
 * Explicitly unavailable Node HTTP client/server APIs for browser and worker runtimes.
 * @module node.http-browser
 */
'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function httpUnavailable() { throw unavailable(name); }; }
class Agent { constructor() { throw unavailable('Agent'); } }
class ClientRequest { constructor() { throw unavailable('ClientRequest'); } }
class IncomingMessage { constructor() { throw unavailable('IncomingMessage'); } }
class OutgoingMessage { constructor() { throw unavailable('OutgoingMessage'); } }
class Server { constructor() { throw unavailable('Server'); } }
class ServerResponse { constructor() { throw unavailable('ServerResponse'); } }
const api = {
  Agent, ClientRequest, IncomingMessage, OutgoingMessage, Server, ServerResponse,
  createServer: unsupported('createServer'),
  get: unsupported('get'),
  request: unsupported('request'),
  validateHeaderName: unsupported('validateHeaderName'),
  validateHeaderValue: unsupported('validateHeaderValue'),
  setMaxIdleHTTPParsers: unsupported('setMaxIdleHTTPParsers'),
  METHODS: Object.freeze([]),
  STATUS_CODES: Object.freeze({}),
  globalAgent: undefined,
  maxHeaderSize: undefined
};
module.exports = api;
