/**
 * Native Node.js module loader, resolution and registration API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.module
 * @publicApi
 */
export * from 'node:module';
import nativeModule from 'node:module';
export default nativeModule;
