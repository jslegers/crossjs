/**
 * Explicitly unavailable Node HTTPS client/server APIs for browser and worker runtimes.
 * @module node.https-browser
 */
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function httpsUnavailable() { throw unavailable(name); }; }
export class Agent { constructor() { throw unavailable('Agent'); } }
export class Server { constructor() { throw unavailable('Server'); } }
export const createServer = unsupported('createServer');
export const get = unsupported('get');
export const request = unsupported('request');
export const globalAgent = undefined;
export const maxHeaderSize = undefined;
const api = { Agent, Server, createServer, get, request, globalAgent, maxHeaderSize };
export default api;
