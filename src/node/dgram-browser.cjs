/**
 * Explicitly unavailable UDP datagram APIs for browser and worker runtimes.
 * @module node.dgram-browser
 */
'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function dgramUnavailable() { throw unavailable(name); }; }
class Socket { constructor() { throw unavailable('Socket'); } }
class SocketAddress { constructor() { throw unavailable('SocketAddress'); } }
module.exports = { Socket, SocketAddress, createSocket: unsupported('createSocket') };
