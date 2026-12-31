/**
 * Explicitly unavailable UDP datagram APIs for browser and worker runtimes.
 * @module node.dgram-browser
 */
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function dgramUnavailable() { throw unavailable(name); }; }
export class Socket { constructor() { throw unavailable('Socket'); } }
export class SocketAddress { constructor() { throw unavailable('SocketAddress'); } }
export const createSocket = unsupported('createSocket');
const api = { Socket, SocketAddress, createSocket };
export default api;
