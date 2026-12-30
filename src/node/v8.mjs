/**
 * Native V8 engine diagnostics, serialization and snapshot API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.v8
 * @publicApi
 */
export * from 'node:v8';
import nativeModule from 'node:v8';
export default nativeModule;
