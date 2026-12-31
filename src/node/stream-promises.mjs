/**
 * Native Node.js stream/promises API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.stream.promises
 * @publicApi
 */
export * from 'node:stream/promises';
import nativeApi from 'node:stream/promises';
export default nativeApi;
