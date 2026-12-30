/**
 * Explicitly unavailable child-process operations for browser and worker runtimes.
 * CrossJS never emulates a shell or executes downloaded package code.
 * @module node.child_process-browser
 */
function unavailable(name) {
  return Object.assign(new Error(name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}

function unsupported(name) {
  return function childProcessUnavailable() {
    throw unavailable(name);
  };
}

export class ChildProcess {
  constructor() {
    throw unavailable('ChildProcess');
  }
}
export const spawn = unsupported('spawn');
export const spawnSync = unsupported('spawnSync');
export const exec = unsupported('exec');
export const execSync = unsupported('execSync');
export const execFile = unsupported('execFile');
export const execFileSync = unsupported('execFileSync');
export const fork = unsupported('fork');
export const _forkChild = unsupported('_forkChild');
export const constants = Object.freeze({});
const api = {
  ChildProcess, spawn, spawnSync, exec, execSync, execFile, execFileSync,
  fork, _forkChild, constants
};
export default api;
