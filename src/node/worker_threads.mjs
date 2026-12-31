/**
 * Native Node.js worker_threads API passthrough.
 * Browser and worker consumers resolve the portable Web Worker facade.
 * @module node.worker_threads
 * @publicApi
 */
export * from 'node:worker_threads';
import nativeWorkerThreads from 'node:worker_threads';
export default nativeWorkerThreads;
