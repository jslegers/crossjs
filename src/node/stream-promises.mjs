/**
 * Native Node.js stream/promises API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.stream.promises
 * @publicApi
 */
export * from 'node:stream/promises';
import nativeApi from 'node:stream/promises';
export default nativeApi;
/**
 * Native Node.js stream promise utilities passthrough.
 * @module node.stream_promises
 * @publicApi
 */
export * from 'node:stream/promises';
import nativeModule from 'node:stream/promises';
export default nativeModule;
