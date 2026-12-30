/**
 * Native Node.js https API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.https
 * @publicApi
 */
export * from 'node:https';
import nativeHttps from 'node:https';
export default nativeHttps;
