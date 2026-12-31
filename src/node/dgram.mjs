/**
 * Native Node.js dgram API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.dgram
 * @publicApi
 */
export * from 'node:dgram';
import nativeDgram from 'node:dgram';
export default nativeDgram;
