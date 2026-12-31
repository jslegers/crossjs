/**
 * Native Node.js fs/promises API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.fs.promises
 * @publicApi
 */
export * from 'node:fs/promises';
import nativeApi from 'node:fs/promises';
export default nativeApi;
