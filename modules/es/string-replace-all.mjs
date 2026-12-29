// GENERATED from src/polyfills/es/string-replace-all.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
// Wrapped so the CommonJS declarations cannot collide with the export names below.
(function (module, exports) {
/**
 * String.prototype.replaceAll fallback.
 *
 * Installs a replaceAll fallback for string and global-regexp search values.
 * @module es.string.replaceAll
 * @publicApi
 */

function substitute(matched, source, position, template) {
  return template.replace(/\$([$&`'])/g, function (_, c) {
    if (c === '$') return '$';
    if (c === '&') return matched;
    if (c === '`') return source.slice(0, position);
    return source.slice(position + matched.length);
  });
}
var replaceAll = {
  replaceAll(searchValue, replaceValue) {
    if (this === null || this === undefined) throw new TypeError('String.prototype.replaceAll called on null or undefined');
    // Only objects are consulted for Symbol.replace, matching the pinned Test262 revision.
    if (searchValue !== null && (typeof searchValue === 'object' || typeof searchValue === 'function')) {
      var matcher = searchValue[Symbol.match];
      if (matcher !== undefined ? !!matcher : Object.prototype.toString.call(searchValue) === '[object RegExp]') {
        var flags = searchValue.flags;
        if (flags === null || flags === undefined || `${flags}`.indexOf('g') < 0) throw new TypeError('replaceAll requires a global RegExp');
      }
      var replacer = searchValue[Symbol.replace];
      if (replacer !== undefined && replacer !== null) return Reflect.apply(replacer, searchValue, [this, replaceValue]);
    }
    var source = `${this}`;
    var needle = `${searchValue}`;
    var functional = typeof replaceValue === 'function';
    var template = functional ? '' : `${replaceValue}`;
    var positions = [];
    var advance = Math.max(1, needle.length);
    var p = source.indexOf(needle);
    while (p !== -1 && p <= source.length) {
      positions.push(p);
      if (p + advance > source.length) break;
      p = source.indexOf(needle, p + advance);
    }
    var result = '', end = 0;
    for (var i = 0; i < positions.length; i++) {
      var at = positions[i];
      var replacement = functional ? `${replaceValue(needle, at, source)}` : substitute(needle, source, at, template);
      result += source.slice(end, at) + replacement;
      end = at + needle.length;
    }
    return result + source.slice(end);
  }
}.replaceAll;
exports.detect = function (g) { return !!(g.String && g.String.prototype.replaceAll); };
exports.install = function (g) {
  if (!g.String || g.String.prototype.replaceAll) return;
  Object.defineProperty(g.String.prototype, 'replaceAll', { configurable: true, writable: true, value: replaceAll });
};
exports.replaceAll = replaceAll;
})(module, module.exports);

export default module.exports;
export const { detect, install, replaceAll } = module.exports;
