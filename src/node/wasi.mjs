/**
 * Native Node.js WASI runtime API passthrough.
 * @module node.wasi
 * @publicApi
 */
export * from 'node:wasi';
import nativeModule from 'node:wasi';
export default nativeModule;
