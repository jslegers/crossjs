/** Explicitly unavailable filesystem promise APIs for browser and worker runtimes. */
function unavailable(name) {
  return Object.assign(new Error('fs/promises.' + name + ' is unavailable in browser and worker runtimes'), {
    code: 'ERR_FEATURE_UNAVAILABLE_ON_PLATFORM'
  });
}
function unsupported(name) { return function fsPromiseUnavailable() { throw unavailable(name); }; }
export const access = unsupported('access');
export const copyFile = unsupported('copyFile');
export const cp = unsupported('cp');
export const glob = unsupported('glob');
export const open = unsupported('open');
export const opendir = unsupported('opendir');
export const rename = unsupported('rename');
export const truncate = unsupported('truncate');
export const rm = unsupported('rm');
export const rmdir = unsupported('rmdir');
export const mkdir = unsupported('mkdir');
export const readdir = unsupported('readdir');
export const readlink = unsupported('readlink');
export const symlink = unsupported('symlink');
export const lstat = unsupported('lstat');
export const stat = unsupported('stat');
export const statfs = unsupported('statfs');
export const link = unsupported('link');
export const unlink = unsupported('unlink');
export const chmod = unsupported('chmod');
export const lchmod = unsupported('lchmod');
export const lchown = unsupported('lchown');
export const chown = unsupported('chown');
export const utimes = unsupported('utimes');
export const lutimes = unsupported('lutimes');
export const realpath = unsupported('realpath');
export const mkdtemp = unsupported('mkdtemp');
export const mkdtempDisposable = unsupported('mkdtempDisposable');
export const writeFile = unsupported('writeFile');
export const appendFile = unsupported('appendFile');
export const readFile = unsupported('readFile');
export const watch = unsupported('watch');
export const constants = Object.freeze({});
const api = { access, copyFile, cp, glob, open, opendir, rename, truncate, rm, rmdir, mkdir,
  readdir, readlink, symlink, lstat, stat, statfs, link, unlink, chmod, lchmod, lchown, chown,
  utimes, lutimes, realpath, mkdtemp, mkdtempDisposable, writeFile, appendFile, readFile, watch, constants };
export default api;
