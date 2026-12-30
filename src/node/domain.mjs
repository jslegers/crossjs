/**
 * Native Node.js legacy domain error-context API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.domain
 * @publicApi
 */
export * from 'node:domain';
import nativeModule from 'node:domain';
export default nativeModule;
