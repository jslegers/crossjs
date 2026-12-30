/**
 * Native Node.js SQLite database API passthrough.
 * @module node.sqlite
 * @publicApi
 */
export * from 'node:sqlite';
import * as nativeModule from 'node:sqlite';
export default nativeModule;
