// GENERATED from src/node/path-browser.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Portable POSIX path fallback for browser and worker builds.
 * @module node.path-browser
 */

function check(value) {
  if (typeof value !== 'string') throw new TypeError('path must be a string');
  return value;
}
function normalize(value) {
  value = check(value);
  if (!value) return '.';
  var absolute = value.charAt(0) === '/';
  var trailing = value.charAt(value.length - 1) === '/';
  var out = [];
  value.split('/').forEach(function (part) {
    if (!part || part === '.') return;
    if (part === '..') {
      if (out.length && out[out.length - 1] !== '..') out.pop();
      else if (!absolute) out.push('..');
    } else out.push(part);
  });
  var result = (absolute ? '/' : '') + out.join('/');
  if (!result) result = absolute ? '/' : '.';
  if (trailing && result !== '/') result += '/';
  return result;
}
function resolve() {
  var joined = '';
  for (var i = arguments.length - 1; i >= -1; i--) {
    var part = i >= 0 ? check(arguments[i]) : '/';
    if (!part) continue;
    joined = part + '/' + joined;
    if (part.charAt(0) === '/') break;
  }
  var result = normalize(joined.charAt(0) === '/' ? joined : '/' + joined);
  return result.length > 1 ? result.replace(/\/+$/, '') : result;
}
function join() {
  var parts = [];
  for (var i = 0; i < arguments.length; i++) {
    var part = check(arguments[i]);
    if (part) parts.push(part);
  }
  var result = normalize(parts.join('/'));
  return result.length > 1 ? result.replace(/\/+$/, '') : result;
}
function dirname(value) {
  value = normalize(value);
  if (value === '/' || value === '.') return value;
  var end = value.charAt(value.length - 1) === '/' ? value.length - 1 : value.length;
  var index = value.lastIndexOf('/', end - 1);
  if (index < 0) return '.';
  if (index === 0) return '/';
  return value.slice(0, index);
}
function basename(value, suffix) {
  value = normalize(value);
  if (value === '/') return '';
  var name = value.slice(value.lastIndexOf('/') + 1);
  if (suffix !== undefined) {
    suffix = check(suffix);
    if (suffix && name.slice(-suffix.length) === suffix) name = name.slice(0, -suffix.length);
  }
  return name;
}
function extname(value) {
  var name = basename(value);
  if (name === '.' || name === '..') return '';
  var index = name.lastIndexOf('.');
  return index <= 0 ? '' : name.slice(index);
}
function isAbsolute(value) { return check(value).charAt(0) === '/'; }
function relative(from, to) {
  var a = resolve(from).split('/').filter(Boolean);
  var b = resolve(to).split('/').filter(Boolean);
  var i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return new Array(a.length - i).fill('..').concat(b.slice(i)).join('/');
}
function parse(value) {
  value = check(value);
  var root = isAbsolute(value) ? '/' : '';
  var dir = dirname(value), base = basename(value), ext = extname(value);
  return { root: root, dir: dir === '.' ? '' : dir, base: base, ext: ext, name: ext ? base.slice(0, -ext.length) : base };
}
function format(value) {
  if (!value || typeof value !== 'object') throw new TypeError('pathObject must be an object');
  var dir = value.dir || value.root || '';
  var base = value.base || ((value.name || '') + (value.ext || ''));
  return dir ? dir + (dir === '/' ? '' : '/') + base : base;
}
var api = {
  sep: '/', delimiter: ':', normalize: normalize, resolve: resolve, join: join,
  dirname: dirname, basename: basename, extname: extname, isAbsolute: isAbsolute,
  relative: relative, toNamespacedPath: function (value) { return value == null ? value : check(value); },
  parse: parse, format: format
};
// POSIX semantics are the only path flavor promised by the portable fallback.
api.posix = api;
module.exports = api;
})(module, module.exports);

export default module.exports;
export const { sep, delimiter, normalize, resolve, join, dirname, basename, extname, isAbsolute, relative, toNamespacedPath, parse, format, posix } = module.exports;
