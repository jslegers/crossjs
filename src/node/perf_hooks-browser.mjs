/** Explicitly unavailable Node performance instrumentation APIs for browser and worker runtimes. */
function unavailable(name) { return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
export class PerformanceObserver { constructor() { throw unavailable('PerformanceObserver'); } }
export class PerformanceObserverEntryList { constructor() { throw unavailable('PerformanceObserverEntryList'); } }
export const monitorEventLoopDelay = unsupported('monitorEventLoopDelay');
export const createHistogram = unsupported('createHistogram');
export const performance = undefined;
export const constants = Object.freeze({});
const api = { PerformanceObserver, PerformanceObserverEntryList, monitorEventLoopDelay, createHistogram, performance, constants };
export default api;
