/**
 * Native Node.js tls API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.tls
 * @publicApi
 */
export * from 'node:tls';
import nativeTls from 'node:tls';
export default nativeTls;
