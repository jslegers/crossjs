/** Explicitly unavailable native node.js performance measurement and event-loop instrumentation api passthrough. for browser and worker runtimes. */
import { createUnavailableModule } from './unavailable-module.mjs';
const api = createUnavailableModule('node:perf_hooks');
export const Performance = api.Performance;
export const PerformanceEntry = api.PerformanceEntry;
export const PerformanceObserver = api.PerformanceObserver;
export const monitorEventLoopDelay = api.monitorEventLoopDelay;
export const createHistogram = api.createHistogram;
export const performance = api.performance;
export const constants = api.constants;
export default api;
