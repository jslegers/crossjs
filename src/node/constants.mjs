/**
 * Native Node.js platform and system constants API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.constants
 * @publicApi
 */
export * from 'node:constants';
import nativeModule from 'node:constants';
export default nativeModule;
