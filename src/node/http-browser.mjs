/**
 * Explicitly unavailable Node HTTP client/server APIs for browser and worker runtimes.
 * @module node.http-browser
 */
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function httpUnavailable() { throw unavailable(name); }; }
export class Agent { constructor() { throw unavailable('Agent'); } }
export class ClientRequest { constructor() { throw unavailable('ClientRequest'); } }
export class IncomingMessage { constructor() { throw unavailable('IncomingMessage'); } }
export class OutgoingMessage { constructor() { throw unavailable('OutgoingMessage'); } }
export class Server { constructor() { throw unavailable('Server'); } }
export class ServerResponse { constructor() { throw unavailable('ServerResponse'); } }
export class WebSocket { constructor() { throw unavailable('WebSocket'); } }
export class CloseEvent { constructor() { throw unavailable('CloseEvent'); } }
export class MessageEvent { constructor() { throw unavailable('MessageEvent'); } }
export const createServer = unsupported('createServer');
export const get = unsupported('get');
export const request = unsupported('request');
export const validateHeaderName = unsupported('validateHeaderName');
export const validateHeaderValue = unsupported('validateHeaderValue');
export const setMaxIdleHTTPParsers = unsupported('setMaxIdleHTTPParsers');
export const setGlobalProxyFromEnv = unsupported('setGlobalProxyFromEnv');
export const METHODS = Object.freeze([]);
export const STATUS_CODES = Object.freeze({});
export const globalAgent = undefined;
export const maxHeaderSize = undefined;
const api = { Agent, ClientRequest, IncomingMessage, OutgoingMessage, Server, ServerResponse,
  WebSocket, CloseEvent, MessageEvent, createServer, get, request, validateHeaderName,
  validateHeaderValue, setMaxIdleHTTPParsers, setGlobalProxyFromEnv, METHODS, STATUS_CODES,
  globalAgent, maxHeaderSize };
export default api;
