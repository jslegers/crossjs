/**
 * Native Node.js net API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.net
 * @publicApi
 */
export * from 'node:net';
import nativeNet from 'node:net';
export default nativeNet;
