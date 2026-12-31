/**
 * Explicitly unavailable Node HTTPS client/server APIs for browser and worker runtimes.
 * @module node.https-browser
 */
'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function httpsUnavailable() { throw unavailable(name); }; }
class Agent { constructor() { throw unavailable('Agent'); } }
class Server { constructor() { throw unavailable('Server'); } }
const api = {
  Agent, Server,
  createServer: unsupported('createServer'),
  get: unsupported('get'),
  request: unsupported('request'),
  globalAgent: undefined,
  maxHeaderSize: undefined
};
module.exports = api;
