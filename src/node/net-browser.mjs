/**
 * Explicitly unavailable TCP networking APIs for browser and worker runtimes.
 * @module node.net-browser
 */
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function netUnavailable() { throw unavailable(name); }; }
export class Socket { constructor() { throw unavailable('Socket'); } }
export class Server { constructor() { throw unavailable('Server'); } }
export class BlockList { constructor() { throw unavailable('BlockList'); } }
export class SocketAddress { constructor() { throw unavailable('SocketAddress'); } }
export class BoundSocket { constructor() { throw unavailable('BoundSocket'); } }
export { Socket as Stream };
export const connect = unsupported('connect');
export const createConnection = unsupported('createConnection');
export const createServer = unsupported('createServer');
export const isIP = unsupported('isIP');
export const isIPv4 = unsupported('isIPv4');
export const isIPv6 = unsupported('isIPv6');
export const getDefaultAutoSelectFamily = unsupported('getDefaultAutoSelectFamily');
export const setDefaultAutoSelectFamily = unsupported('setDefaultAutoSelectFamily');
export const getDefaultAutoSelectFamilyAttemptTimeout = unsupported('getDefaultAutoSelectFamilyAttemptTimeout');
export const setDefaultAutoSelectFamilyAttemptTimeout = unsupported('setDefaultAutoSelectFamilyAttemptTimeout');
const api = { Socket, Stream: Socket, Server, BlockList, SocketAddress, BoundSocket, connect,
  createConnection, createServer, isIP, isIPv4, isIPv6, getDefaultAutoSelectFamily,
  setDefaultAutoSelectFamily, getDefaultAutoSelectFamilyAttemptTimeout,
  setDefaultAutoSelectFamilyAttemptTimeout };
export default api;
