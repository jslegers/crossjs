/**
 * Native Node.js dns/promises API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.dns.promises
 * @publicApi
 */
export * from 'node:dns/promises';
import nativeApi from 'node:dns/promises';
export default nativeApi;
