/**
 * Native Node.js stream promise utilities passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.stream_promises
 * @publicApi
 */
export * from 'node:stream/promises';
import nativeModule from 'node:stream/promises';
export default nativeModule;
