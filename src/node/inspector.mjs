/**
 * Native Node.js inspector and debugging protocol API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.inspector
 * @publicApi
 */
export * from 'node:inspector';
import nativeModule from 'node:inspector';
export default nativeModule;
