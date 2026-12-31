/**
 * Explicitly unavailable TLS APIs for browser and worker runtimes.
 * @module node.tls-browser
 */
'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function tlsUnavailable() { throw unavailable(name); }; }
class TLSSocket { constructor() { throw unavailable('TLSSocket'); } }
class Server { constructor() { throw unavailable('Server'); } }
class SecureContext { constructor() { throw unavailable('SecureContext'); } }
const api = {
  TLSSocket, Server, SecureContext,
  connect: unsupported('connect'),
  createServer: unsupported('createServer'),
  createSecureContext: unsupported('createSecureContext'),
  createSecurePair: unsupported('createSecurePair'),
  checkServerIdentity: unsupported('checkServerIdentity'),
  convertALPNProtocols: unsupported('convertALPNProtocols'),
  getCiphers: unsupported('getCiphers'),
  getCACertificates: unsupported('getCACertificates'),
  setDefaultCACertificates: unsupported('setDefaultCACertificates'),
  getCertificateCompressionAlgorithms: unsupported('getCertificateCompressionAlgorithms'),
  rootCertificates: Object.freeze([]),
  DEFAULT_ECDH_CURVE: undefined,
  DEFAULT_MAX_VERSION: undefined,
  DEFAULT_MIN_VERSION: undefined,
  DEFAULT_CIPHERS: undefined,
  CLIENT_RENEG_LIMIT: undefined,
  CLIENT_RENEG_WINDOW: undefined
};
module.exports = api;
