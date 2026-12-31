/**
 * Native Node.js cluster API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.cluster
 * @publicApi
 */
export * from 'node:cluster';
import nativeCluster from 'node:cluster';
export default nativeCluster;
