/**
 * Native Node.js WASI runtime API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.wasi
 * @publicApi
 */
export * from 'node:wasi';
import nativeModule from 'node:wasi';
export default nativeModule;
