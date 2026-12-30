/**
 * Native Node.js zlib API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.zlib
 * @publicApi
 */
export * from 'node:zlib';
import nativeZlib from 'node:zlib';
export default nativeZlib;
