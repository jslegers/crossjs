/**
 * Native Node.js tracing category and tracing-session API passthrough.
 * Browser and worker consumers resolve the explicit unavailable facade.
 * @module node.trace_events
 * @publicApi
 */
export * from 'node:trace_events';
import nativeModule from 'node:trace_events';
export default nativeModule;
