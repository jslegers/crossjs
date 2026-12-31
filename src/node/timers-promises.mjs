/**
 * Native Node.js timers/promises API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.timers.promises
 * @publicApi
 */
export * from 'node:timers/promises';
import nativeApi from 'node:timers/promises';
export default nativeApi;
