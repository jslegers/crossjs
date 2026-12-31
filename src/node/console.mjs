/**
 * Native Node.js console API passthrough.
 * Browser consumers receive host-console forwarding and explicit unsupported class APIs.
 * @module node.console
 * @publicApi
 */
export * from 'node:console';
import nativeApi from 'node:console';
export default nativeApi;
