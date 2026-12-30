/**
 * Native Node.js http API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.http
 * @publicApi
 */
export * from 'node:http';
import nativeHttp from 'node:http';
export default nativeHttp;
