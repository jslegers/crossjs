/**
 * Explicitly unavailable TCP networking APIs for browser and worker runtimes.
 * @module node.net-browser
 */
'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) {
  return function netUnavailable() { throw unavailable(name); };
}
class Socket { constructor() { throw unavailable('Socket'); } }
class Server { constructor() { throw unavailable('Server'); } }
class BlockList { constructor() { throw unavailable('BlockList'); } }
class SocketAddress { constructor() { throw unavailable('SocketAddress'); } }
class BoundSocket { constructor() { throw unavailable('BoundSocket'); } }
const api = {
  Socket, Stream: Socket, Server, BlockList, SocketAddress, BoundSocket,
  connect: unsupported('connect'),
  createConnection: unsupported('createConnection'),
  createServer: unsupported('createServer'),
  isIP: unsupported('isIP'),
  isIPv4: unsupported('isIPv4'),
  isIPv6: unsupported('isIPv6'),
  getDefaultAutoSelectFamily: unsupported('getDefaultAutoSelectFamily'),
  setDefaultAutoSelectFamily: unsupported('setDefaultAutoSelectFamily'),
  getDefaultAutoSelectFamilyAttemptTimeout: unsupported('getDefaultAutoSelectFamilyAttemptTimeout'),
  setDefaultAutoSelectFamilyAttemptTimeout: unsupported('setDefaultAutoSelectFamilyAttemptTimeout')
};
module.exports = api;
