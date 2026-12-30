/** Explicitly unavailable native node.js http/2 client and server api passthrough. for browser and worker runtimes. */
import { createUnavailableModule } from './unavailable-module.mjs';
const api = createUnavailableModule('node:http2');
export const connect = api.connect;
export const createServer = api.createServer;
export const createSecureServer = api.createSecureServer;
export const getDefaultSettings = api.getDefaultSettings;
export const getPackedSettings = api.getPackedSettings;
export const getUnpackedSettings = api.getUnpackedSettings;
export const Http2Server = api.Http2Server;
export const Http2SecureServer = api.Http2SecureServer;
export const Http2Session = api.Http2Session;
export const ClientHttp2Session = api.ClientHttp2Session;
export const ServerHttp2Session = api.ServerHttp2Session;
export const Http2Stream = api.Http2Stream;
export const Http2ServerRequest = api.Http2ServerRequest;
export const Http2ServerResponse = api.Http2ServerResponse;
export const constants = api.constants;
export default api;
