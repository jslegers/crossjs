/**
 * Native Node.js stream API passthrough.
 * Browser and worker consumers resolve the portable fallback via package conditions.
 * @module node.stream
 * @publicApi
 */
export * from 'node:stream';
import nativeStream from 'node:stream';
export default nativeStream;
