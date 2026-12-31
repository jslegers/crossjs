/**
 * Native Node.js test runner reporter API passthrough.
 * @module node.test_reporters
 * @publicApi
 */
export * from 'node:test/reporters';
import * as nativeModule from 'node:test/reporters';
export default nativeModule;
