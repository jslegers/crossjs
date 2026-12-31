/**
 * Native Node.js util/types API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.util.types
 * @publicApi
 */
export * from 'node:util/types';
import nativeApi from 'node:util/types';
export default nativeApi;
