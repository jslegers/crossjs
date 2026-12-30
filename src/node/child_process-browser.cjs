/**
 * Explicitly unavailable child-process operations for browser and worker runtimes.
 * CrossJS never emulates a shell or executes downloaded package code.
 * @module node.child_process-browser
 */
'use strict';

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

class ChildProcess {
  constructor() {
    throw unavailable('ChildProcess');
  }
}

const api = {
  ChildProcess,
  spawn: unsupported('spawn'),
  spawnSync: unsupported('spawnSync'),
  exec: unsupported('exec'),
  execSync: unsupported('execSync'),
  execFile: unsupported('execFile'),
  execFileSync: unsupported('execFileSync'),
  fork: unsupported('fork'),
  _forkChild: unsupported('_forkChild'),
  constants: Object.freeze({})
};

module.exports = api;
