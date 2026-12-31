/**
 * Native Node.js URL API passthrough.
 * Browser consumers receive standard URL primitives and explicit Node-only boundaries.
 * @module node.url
 * @publicApi
 */
export * from 'node:url';
import nativeApi from 'node:url';
export default nativeApi;
