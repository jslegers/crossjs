/**
 * Native Node.js child_process API passthrough.
 * Browser and worker consumers resolve the explicit unsupported facade.
 * @module node.child_process
 * @publicApi
 */
export * from 'node:child_process';
import nativeChildProcess from 'node:child_process';
export default nativeChildProcess;
