/**
 * Native Node.js test runner API passthrough.
 * @module node.test
 * @publicApi
 */
export * from 'node:test';
import nativeModule from 'node:test';
export default nativeModule;
