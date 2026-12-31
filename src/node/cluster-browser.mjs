/**
 * Explicitly unavailable cluster process-management APIs for browser and worker runtimes.
 * @module node.cluster-browser
 */
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function clusterUnavailable() { throw unavailable(name); }; }
export class Worker { constructor() { throw unavailable('Worker'); } }
export const fork = unsupported('fork');
export const disconnect = unsupported('disconnect');
export const setupPrimary = unsupported('setupPrimary');
export const setupMaster = unsupported('setupMaster');
export const on = unsupported('on');
export const once = unsupported('once');
export const emit = unsupported('emit');
export const addListener = unsupported('addListener');
export const removeListener = unsupported('removeListener');
export const isPrimary = false;
export const isMaster = false;
export const isWorker = false;
export const worker = null;
export const workers = undefined;
export const settings = undefined;
export const schedulingPolicy = undefined;
export const SCHED_NONE = undefined;
export const SCHED_RR = undefined;
const api = { Worker, fork, disconnect, setupPrimary, setupMaster, on, once, emit, addListener,
  removeListener, isPrimary, isMaster, isWorker, worker, workers, settings, schedulingPolicy,
  SCHED_NONE, SCHED_RR };
export default api;
