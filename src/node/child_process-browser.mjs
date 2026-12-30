/**
 * Explicitly unavailable child-process operations for browser and worker runtimes.
 * CrossJS never emulates a shell or executes downloaded package code.
 * @module node.child_process-browser
 */
import api from './child_process-browser.cjs';

export const ChildProcess = api.ChildProcess;
export const spawn = api.spawn;
export const spawnSync = api.spawnSync;
export const exec = api.exec;
export const execSync = api.execSync;
export const execFile = api.execFile;
export const execFileSync = api.execFileSync;
export const fork = api.fork;
export const _forkChild = api._forkChild;
export const constants = api.constants;
export default api;
