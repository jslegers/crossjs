/** Explicitly unavailable filesystem promise APIs for browser and worker runtimes. */
'use strict';
function unavailable(name) {
  return Object.assign(new Error('fs/promises.' + name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function fsPromiseUnavailable() { throw unavailable(name); }; }
const names = ['access','copyFile','cp','glob','open','opendir','rename','truncate','rm','rmdir',
  'mkdir','readdir','readlink','symlink','lstat','stat','statfs','link','unlink','chmod','lchmod',
  'lchown','chown','utimes','lutimes','realpath','mkdtemp','mkdtempDisposable','writeFile',
  'appendFile','readFile','watch'];
const api = Object.create(null);
for (const name of names) api[name] = unsupported(name);
api.constants = Object.freeze({});
module.exports = api;
