/**
 * Native Node.js tty API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.tty
 * @publicApi
 */
export * from 'node:tty';
import nativeTty from 'node:tty';
export default nativeTty;
