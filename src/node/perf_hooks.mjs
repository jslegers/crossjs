/**
 * Native Node.js performance measurement and event-loop instrumentation API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.perf_hooks
 * @publicApi
 */
export * from 'node:perf_hooks';
import nativeModule from 'node:perf_hooks';
export default nativeModule;
