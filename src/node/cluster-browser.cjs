/**
 * Explicitly unavailable cluster process-management APIs for browser and worker runtimes.
 * @module node.cluster-browser
 */
'use strict';
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function clusterUnavailable() { throw unavailable(name); }; }
class Worker { constructor() { throw unavailable('Worker'); } }
module.exports = {
  Worker, fork: unsupported('fork'), disconnect: unsupported('disconnect'),
  setupPrimary: unsupported('setupPrimary'), setupMaster: unsupported('setupMaster'),
  on: unsupported('on'), once: unsupported('once'), emit: unsupported('emit'),
  addListener: unsupported('addListener'), removeListener: unsupported('removeListener'),
  isPrimary: false, isMaster: false, isWorker: false, worker: null,
  workers: undefined, settings: undefined, schedulingPolicy: undefined,
  SCHED_NONE: undefined, SCHED_RR: undefined
};
