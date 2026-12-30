/**
 * Native Node.js HTTP/2 client and server API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.http2
 * @publicApi
 */
export * from 'node:http2';
import nativeModule from 'node:http2';
export default nativeModule;
