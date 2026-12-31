/**
 * Native Node.js repl API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.repl
 * @publicApi
 */
export * from 'node:repl';
import nativeRepl from 'node:repl';
export default nativeRepl;
