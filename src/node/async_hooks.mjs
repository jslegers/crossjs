/**
 * Native Node.js async_hooks API passthrough.
 * @module node.async_hooks
 * @publicApi
 */
export * from 'node:async_hooks';
import nativeApi from 'node:async_hooks';
export default nativeApi;
