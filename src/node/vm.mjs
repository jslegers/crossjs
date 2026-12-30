/**
 * Native Node.js virtual-machine contexts and module evaluation API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.vm
 * @publicApi
 */
export * from 'node:vm';
import nativeModule from 'node:vm';
export default nativeModule;
