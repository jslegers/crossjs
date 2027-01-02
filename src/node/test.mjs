/**
 * Native Node.js test runner API passthrough.
 * @module node.test
 * @publicApi
 */
export * from '../env/node/test.mjs';
import nativeModule from '../env/node/test.mjs';
export default nativeModule;
