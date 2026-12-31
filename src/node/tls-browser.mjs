/**
 * Explicitly unavailable TLS APIs for browser and worker runtimes.
 * @module node.tls-browser
 */
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function tlsUnavailable() { throw unavailable(name); }; }
export class TLSSocket { constructor() { throw unavailable('TLSSocket'); } }
export class Server { constructor() { throw unavailable('Server'); } }
export class SecureContext { constructor() { throw unavailable('SecureContext'); } }
export const connect = unsupported('connect');
export const createServer = unsupported('createServer');
export const createSecureContext = unsupported('createSecureContext');
export const createSecurePair = unsupported('createSecurePair');
export const checkServerIdentity = unsupported('checkServerIdentity');
export const convertALPNProtocols = unsupported('convertALPNProtocols');
export const getCiphers = unsupported('getCiphers');
export const getCACertificates = unsupported('getCACertificates');
export const setDefaultCACertificates = unsupported('setDefaultCACertificates');
export const getCertificateCompressionAlgorithms = unsupported('getCertificateCompressionAlgorithms');
export const rootCertificates = Object.freeze([]);
export const DEFAULT_ECDH_CURVE = undefined;
export const DEFAULT_MAX_VERSION = undefined;
export const DEFAULT_MIN_VERSION = undefined;
export const DEFAULT_CIPHERS = undefined;
export const CLIENT_RENEG_LIMIT = undefined;
export const CLIENT_RENEG_WINDOW = undefined;
const api = { TLSSocket, Server, SecureContext, connect, createServer, createSecureContext,
  createSecurePair, checkServerIdentity, convertALPNProtocols, getCiphers, getCACertificates,
  setDefaultCACertificates, getCertificateCompressionAlgorithms, rootCertificates,
  DEFAULT_ECDH_CURVE, DEFAULT_MAX_VERSION, DEFAULT_MIN_VERSION, DEFAULT_CIPHERS,
  CLIENT_RENEG_LIMIT, CLIENT_RENEG_WINDOW };
export default api;
