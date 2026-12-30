/**
 * Native Node.js inspector API passthrough.
 * @module node.inspector
 * @publicApi
 */
export * from 'node:inspector';
import nativeApi from 'node:inspector';
export default nativeApi;
