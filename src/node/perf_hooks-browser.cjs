/** Explicitly unavailable Node performance instrumentation APIs for browser and worker runtimes. */
'use strict';
function unavailable(name) { return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), { code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM' }); }
function unsupported(name) { return function unavailableOperation() { throw unavailable(name); }; }
class PerformanceObserver { constructor() { throw unavailable('PerformanceObserver'); } }
class PerformanceObserverEntryList { constructor() { throw unavailable('PerformanceObserverEntryList'); } }
module.exports = { PerformanceObserver, PerformanceObserverEntryList,
  monitorEventLoopDelay: unsupported('monitorEventLoopDelay'),
  createHistogram: unsupported('createHistogram'),
  performance: undefined, constants: Object.freeze({}) };
