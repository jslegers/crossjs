/**
 * Native Node.js http2 API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.http2
 * @publicApi
 */
export * from 'node:http2';
import nativeHttp2 from 'node:http2';
export default nativeHttp2;
