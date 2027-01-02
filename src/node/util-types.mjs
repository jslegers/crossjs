/**
 * Native Node.js util/types API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.util.types
 * @publicApi
 */
export * from '../env/node/util-types.mjs';
import nativeApi from '../env/node/util-types.mjs';
export default nativeApi;
