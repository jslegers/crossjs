// GENERATED from src/polyfills/node/path.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * POSIX path compatibility subset.
 *
 * Exports POSIX-oriented normalize, resolve, join, relative, dirname, basename, extname, parse and format helpers.
 * @module node.path
 * @publicApi
 */

/* POSIX path subset. Windows path semantics are intentionally separate and not implied. */
function normalize(path) {
  if (typeof path !== 'string') throw new TypeError('path must be a string');
  if (!path) return '.';
  var absolute = path.charAt(0) === '/';
  var trailing = path.charAt(path.length - 1) === '/';
  var parts = path.split('/');
  var out = [];
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i];
    if (!p || p === '.') continue;
    if (p === '..') {
      if (out.length && out[out.length - 1] !== '..') out.pop();
      else if (!absolute) out.push('..');
    } else out.push(p);
  }
  var result = (absolute ? '/' : '') + out.join('/');
  if (!result) result = absolute ? '/' : '.';
  if (trailing && result !== '/') result += '/';
  return result;
}
function resolve() {
  var joined = '';
  for (var i = arguments.length - 1; i >= -1; i--) {
    var part = i >= 0 ? arguments[i] : '/';
    if (typeof part !== 'string') throw new TypeError('path must be a string');
    if (!part) continue;
    joined = part + '/' + joined;
    if (part.charAt(0) === '/') break;
  }
  var result = normalize(joined.charAt(0) === '/' ? joined : '/' + joined); return result.length > 1 ? result.replace(/\/+$/, '') : result;
}
function join() {
  var parts = [];
  for (var i = 0; i < arguments.length; i++) {
    if (typeof arguments[i] !== 'string') throw new TypeError('path must be a string');
    if (arguments[i]) parts.push(arguments[i]);
  }
  var result = normalize(parts.join('/')); return result.length > 1 ? result.replace(/\/+$/, '') : result;
}
function dirname(path) {
  path = normalize(path);
  if (path === '/' || path === '.') return path === '/' ? '/' : '.';
  var end = path.charAt(path.length - 1) === '/' ? path.length - 1 : path.length;
  var idx = path.lastIndexOf('/', end - 1);
  if (idx < 0) return '.';
  if (idx === 0) return '/';
  return path.slice(0, idx);
}
function basename(path, suffix) {
  path = normalize(path);
  if (path === '/') return '';
  var name = path.slice(path.lastIndexOf('/') + 1);
  if (suffix && name.slice(-suffix.length) === suffix) name = name.slice(0, -suffix.length);
  return name;
}
function extname(path) {
  var name = basename(path);
  if (name === '.' || name === '..') return '';
  var i = name.lastIndexOf('.');
  return i <= 0 ? '' : name.slice(i);
}
function isAbsolute(path) {
  if (typeof path !== 'string') throw new TypeError('path must be a string');
  return path.charAt(0) === '/';
}
function relative(from, to) {
  var a = resolve(from).split('/').filter(Boolean), b = resolve(to).split('/').filter(Boolean), i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return new Array(a.length - i).fill('..').concat(b.slice(i)).join('/');
}
module.exports = {
  sep: '/', delimiter: ':', normalize: normalize, resolve: resolve, join: join,
  dirname: dirname, basename: basename, extname: extname, isAbsolute: isAbsolute,
  relative: relative, parse: function (p) {
    var root = isAbsolute(p) ? '/' : '', dir = dirname(p), base = basename(p), ext = extname(p);
    return { root: root, dir: dir === '.' ? '' : dir, base: base, ext: ext, name: ext ? base.slice(0, -ext.length) : base };
  },
  format: function (o) {
    if (!o || typeof o !== 'object') throw new TypeError('pathObject must be an object');
    var base = o.base || ((o.name || '') + (o.ext || ''));
    return (o.dir || o.root || '') + (o.dir || o.root ? '/' : '') + base;
  }
};
})(module, module.exports);

export default module.exports;
