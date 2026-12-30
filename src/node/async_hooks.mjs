/**
 * Native Node.js asynchronous context and lifecycle hooks API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.async_hooks
 * @publicApi
 */
export * from 'node:async_hooks';
import nativeModule from 'node:async_hooks';
export default nativeModule;
