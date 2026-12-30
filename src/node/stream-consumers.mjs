/**
 * Native Node.js stream consumption helpers passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.stream_consumers
 * @publicApi
 */
export * from 'node:stream/consumers';
import nativeModule from 'node:stream/consumers';
export default nativeModule;
