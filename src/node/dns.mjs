/**
 * Native Node.js dns API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.dns
 * @publicApi
 */
export * from 'node:dns';
import nativeDns from 'node:dns';
export default nativeDns;
