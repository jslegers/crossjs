// GENERATED from src/node/util.cjs by scripts/generate-esm.cjs. Do not edit.
import ____util_almostnode from './util-almostnode.mjs';
import ____util_parse_args from './util-parse-args.mjs';
import ____util_mime from './util-mime.mjs';
const module = { exports: {} };
(function (module, exports) {
/**
 * Node util compatibility layer.
 *
 * Provides Node-style object inspection and printf formatting, circular references,
 * custom inspection hooks, type predicates, callback adapters, deep equality,
 * argument parsing and MIME helpers.
 * @module node.util
 * @publicApi
 */

exports.inherits=function(ctor,superCtor){if(typeof superCtor!=='function'||typeof ctor!=='function')throw new TypeError('Constructor arguments must be functions');ctor.super_=superCtor;ctor.prototype=Object.create(superCtor.prototype,{constructor:{value:ctor,writable:true,configurable:true}});};
exports.isArray=Array.isArray;exports.isBuffer=function(v){return !!(v&&v.constructor&&v.constructor.isBuffer&&v.constructor.isBuffer(v));};exports.isDeepStrictEqual=function(a,b){if(Object.is(a,b))return true;if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;var ka=Object.keys(a),kb=Object.keys(b);return ka.length===kb.length&&ka.every(function(k){return Object.prototype.hasOwnProperty.call(b,k)&&exports.isDeepStrictEqual(a[k],b[k]);});};
exports.format=function(f){var args=Array.prototype.slice.call(arguments,1),i=0;if(typeof f!=='string')return [f].concat(args).map(String).join(' ');return f.replace(/%[sdifjoO%]/g,function(t){if(t==='%%')return '%';if(i>=args.length)return t;var v=args[i++];if(t==='%s')return String(v);if(t==='%d'||t==='%i'||t==='%f')return String(Number(v));if(t==='%j')try{return JSON.stringify(v);}catch(_){return '[Circular]';}return String(v);})+(i<args.length?' '+args.slice(i).join(' '):'');};
exports.deprecate=function(fn,msg){var warned=false;return function(){if(!warned){warned=true;if(typeof console!=='undefined'&&console.warn)console.warn(msg);}return fn.apply(this,arguments);};};exports.debuglog=function(){return function(){};};exports.types={isDate:function(v){return v instanceof Date;},isRegExp:function(v){return v instanceof RegExp;},isPromise:function(v){return !!v&&typeof v.then==='function';}};
// Added from vendored sources; the definitions above take precedence.
var extras=____util_almostnode;Object.keys(extras).forEach(function(k){if(!(k in exports))exports[k]=extras[k];});
exports.parseArgs=____util_parse_args.parseArgs;
var mime=____util_mime;exports.MIMEType=mime.MIMEType;exports.MIMEParams=mime.MIMEParams;


var inspectCustom = typeof Symbol === 'function' && Symbol.for ? Symbol.for('nodejs.util.inspect.custom') : undefined;
var inspectDefaults = { showHidden: false, depth: 2, colors: false, customInspect: true, showProxy: false, maxArrayLength: 100, maxStringLength: 10000, breakLength: 80, compact: 3, sorted: false, getters: false, numericSeparator: false };
function quoteString(value) {
  var out = "'", s = String(value);
  for (var i = 0; i < s.length; i++) {
    var c = s.charAt(i);
    if (c === "'") out += "\\'";
    else if (c === "\\") out += "\\\\";
    else if (c === "\n") out += "\\n";
    else if (c === "\r") out += "\\r";
    else if (c === "\t") out += "\\t";
    else if (c === "\b") out += "\\b";
    else if (c === "\f") out += "\\f";
    else out += c;
  }
  return out + "'";
}
function inspectKey(key) {
  if (typeof key === 'symbol') return '[' + String(key) + ']';
  return /^[A-Za-z_$][\w$]*$/.test(key) ? key : quoteString(key);
}
function inspectValue(value, options, depth, seen, anchors) {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  var type = typeof value;
  if (type === 'string') {
    var string = value;
    if (options.maxStringLength !== null && string.length > options.maxStringLength) string = string.slice(0, options.maxStringLength) + '... ' + (value.length - options.maxStringLength) + ' more characters';
    return quoteString(string);
  }
  if (type === 'number') {
    if (Object.is(value, -0)) return '-0';
    if (options.numericSeparator && Number.isInteger(value)) return value.toLocaleString('en-US').replace(/,/g, '_');
    return String(value);
  }
  if (type === 'bigint') return String(value) + 'n';
  if (type === 'boolean' || type === 'symbol') return String(value);
  if (type === 'function') return '[Function' + (value.name ? ': ' + value.name : '') + ']';
  if (type !== 'object') return String(value);
  var seenIndex = seen.indexOf(value);
  if (seenIndex !== -1) return '[Circular *' + anchors[seenIndex] + ']';
  var anchor = seen.length + 1;
  seen.push(value); anchors.push(anchor);
  if (options.customInspect && inspectCustom) {
    try {
      var customMethod = value[inspectCustom];
      if (typeof customMethod === 'function' && customMethod !== inspect) {
        var custom = customMethod.call(value, depth, options, inspect);
        if (typeof custom === 'string') { seen.pop(); anchors.pop(); return custom; }
        if (custom !== value) { seen.pop(); anchors.pop(); return inspectValue(custom, options, depth, seen, anchors); }
      }
    } catch (error) { seen.pop(); anchors.pop(); return '[Inspection threw: ' + error.message + ']'; }
  }
  if (depth < 0) { seen.pop(); anchors.pop(); return Array.isArray(value) ? '[Array]' : '[Object]'; }
  var result, keys, items, i;
  if (value instanceof Date) result = Number.isNaN(value.getTime()) ? 'Invalid Date' : value.toISOString();
  else if (value instanceof RegExp) result = value.toString();
  else if (value instanceof Error) {
    result = (value.name || 'Error') + (value.message ? ': ' + value.message : '');
    if (options.showHidden && value.stack) result = value.stack;
  } else if (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView && ArrayBuffer.isView(value)) {
    if (value instanceof DataView) result = 'DataView { byteLength: ' + value.byteLength + ' }';
    else {
      items = Array.prototype.slice.call(value, 0, options.maxArrayLength === null ? value.length : options.maxArrayLength);
      result = value.constructor.name + '(' + value.length + ') [ ' + items.map(function(item) { return inspectValue(item, options, depth - 1, seen, anchors); }).join(', ') + (value.length > items.length ? ', ... ' + (value.length - items.length) + ' more items' : '') + ' ]';
    }
  } else if (value instanceof Map) {
    items = [];
    value.forEach(function(v, k) { if (options.maxArrayLength === null || items.length < options.maxArrayLength) items.push(inspectValue(k, options, depth - 1, seen, anchors) + ' => ' + inspectValue(v, options, depth - 1, seen, anchors)); });
    result = 'Map(' + value.size + ') { ' + items.join(', ') + (value.size > items.length ? ', ... ' + (value.size - items.length) + ' more items' : '') + ' }';
  } else if (value instanceof Set) {
    items = [];
    value.forEach(function(v) { if (options.maxArrayLength === null || items.length < options.maxArrayLength) items.push(inspectValue(v, options, depth - 1, seen, anchors)); });
    result = 'Set(' + value.size + ') { ' + items.join(', ') + (value.size > items.length ? ', ... ' + (value.size - items.length) + ' more items' : '') + ' }';
  } else if (Array.isArray(value)) {
    items = [];
    var max = options.maxArrayLength === null ? value.length : Math.min(value.length, options.maxArrayLength);
    for (i = 0; i < max; i++) items.push(Object.prototype.hasOwnProperty.call(value, i) ? inspectValue(value[i], options, depth - 1, seen, anchors) : '<empty>');
    result = '[ ' + items.join(', ') + (value.length > items.length ? ', ... ' + (value.length - items.length) + ' more items' : '') + ' ]';
  } else {
    keys = options.showHidden ? Object.getOwnPropertyNames(value) : Object.keys(value);
    if (options.showHidden && Object.getOwnPropertySymbols) keys = keys.concat(Object.getOwnPropertySymbols(value));
    if (options.sorted) keys.sort(typeof options.sorted === 'function' ? options.sorted : function(a, b) { return String(a).localeCompare(String(b)); });
    items = [];
    for (i = 0; i < keys.length && (options.maxArrayLength === null || i < options.maxArrayLength); i++) {
      var key = keys[i], descriptor = Object.getOwnPropertyDescriptor(value, key), rendered;
      if (!descriptor) continue;
      if (Object.prototype.hasOwnProperty.call(descriptor, 'value')) rendered = inspectValue(descriptor.value, options, depth - 1, seen, anchors);
      else if ((options.getters === true || options.getters === 'get') && typeof descriptor.get === 'function') {
        try { rendered = inspectValue(descriptor.get.call(value), options, depth - 1, seen, anchors); }
        catch (error) { rendered = '[Getter: ' + error.message + ']'; }
      } else rendered = descriptor.get && descriptor.set ? '[Getter/Setter]' : descriptor.get ? '[Getter]' : '[Setter]';
      items.push(inspectKey(key) + ': ' + rendered);
    }
    var prefix = Object.getPrototypeOf(value) === null ? '[Object: null prototype] ' : '';
    result = prefix + '{ ' + items.join(', ') + (keys.length > items.length ? ', ... ' + (keys.length - items.length) + ' more items' : '') + ' }';
  }
  seen.pop(); anchors.pop();
  if (result === '{  }') return '{}';
  if (result.length > options.breakLength && result.indexOf(', ') !== -1) {
    result = result.replace(/, /g, ',\n  ').replace(/^\[ /, '[\n  ').replace(/ \]$/, '\n]').replace(/^\{ /, '{\n  ').replace(/ \}$/, '\n}');
  }
  return result;
}
function inspect(value, options, depth, colors) {
  if (typeof options === 'number') options = { depth: options };
  var opts = Object.assign({}, inspectDefaults, options || {});
  if (depth !== undefined) opts.depth = depth;
  if (colors !== undefined) opts.colors = colors;
  if (opts.maxArrayLength === null) opts.maxArrayLength = null;
  if (opts.maxStringLength === null) opts.maxStringLength = null;
  if (opts.depth === null) opts.depth = Number.MAX_SAFE_INTEGER;
  if (typeof opts.breakLength !== 'number' || opts.breakLength < 1) opts.breakLength = 80;
  return inspectValue(value, opts, opts.depth, [], []);
}
inspect.custom = inspectCustom;
inspect.defaultOptions = inspectDefaults;
inspect.colors = {};
inspect.styles = {};
function formatWithOptions(options) {
  var args = Array.prototype.slice.call(arguments, 1);
  if (!args.length) return '';
  var first = args[0];
  function formatArg(item, inspectOptions) {
    return item !== null && (typeof item === 'object' || typeof item === 'function') ? inspect(item, inspectOptions) : String(item);
  }
  if (typeof first !== 'string') return args.map(function(item) { return formatArg(item, options); }).join(' ');
  var index = 0;
  var output = first.replace(/%[sdifjoO%]/g, function(token) {
    if (token === '%%') return '%';
    if (index + 1 >= args.length) return token;
    var value = args[++index];
    if (token === '%s') return value !== null && (typeof value === 'object' || typeof value === 'function') ? inspect(value, Object.assign({}, options || {}, { depth: 0 })) : String(value);
    if (token === '%d') { try { return typeof value === 'bigint' ? String(value) : String(Number(value)); } catch (_) { return 'NaN'; } }
    if (token === '%i') { try { return String(parseInt(value, 10)); } catch (_) { return 'NaN'; } }
    if (token === '%f') { try { return String(parseFloat(value)); } catch (_) { return 'NaN'; } }
    if (token === '%j') { try { return JSON.stringify(value); } catch (_) { return '[Circular]'; } }
    if (token === '%o') return inspect(value, Object.assign({}, options || {}, { showHidden: true, depth: 4 }));
    return inspect(value, options);
  });
  for (var i = index + 1; i < args.length; i++) output += ' ' + formatArg(args[i], options);
  return output;
}
exports.inspect = inspect;
exports.formatWithOptions = formatWithOptions;
exports.format = function() { return formatWithOptions.apply(null, [undefined].concat(Array.prototype.slice.call(arguments))); };
exports.deprecate = function(fn, message) {
  if (typeof fn !== 'function') throw new TypeError('"fn" argument must be a function');
  var warned = false;
  return function() {
    if (!warned) { warned = true; if (typeof process !== 'undefined' && process.emitWarning) process.emitWarning(message, 'DeprecationWarning'); else if (typeof console !== 'undefined' && console.warn) console.warn(message); }
    return fn.apply(this, arguments);
  };
};
var debugCache = Object.create(null);
exports.debuglog = function(section) {
  var key = String(section).toUpperCase();
  if (!Object.prototype.hasOwnProperty.call(debugCache, key)) {
    var debug = typeof process !== 'undefined' && process.env ? process.env.NODE_DEBUG || '' : '';
    var escaped = key.replace(/[.*+?^|]/g, '\\$&');
    var enabled = new RegExp('(^|[,\\s])' + escaped + '([,\\s]|$)', 'i').test(debug);
    debugCache[key] = enabled ? function() {
      var message = formatWithOptions(undefined, '[' + key + '] ' + Array.prototype.join.call(arguments, ' '));
      if (typeof process !== 'undefined' && process.stderr && process.stderr.write) process.stderr.write(message + '\n');
      else if (typeof console !== 'undefined' && console.warn) console.warn(message);
    } : function() {};
  }
  return debugCache[key];
};
exports.isArray = Array.isArray;
exports.isBuffer = function(value) { return !!(value && value.constructor && value.constructor.isBuffer && value.constructor.isBuffer(value)); };
exports.types = Object.assign({}, exports.types || {}, {
  isDate: function(v) { return v instanceof Date; },
  isRegExp: function(v) { return v instanceof RegExp; },
  isPromise: function(v) { return !!v && (typeof v === 'object' || typeof v === 'function') && typeof v.then === 'function'; },
  isNativeError: function(v) { return v instanceof Error; },
  isArgumentsObject: function(v) { return Object.prototype.toString.call(v) === '[object Arguments]'; },
  isArrayBuffer: function(v) { return typeof ArrayBuffer !== 'undefined' && v instanceof ArrayBuffer; },
  isAnyArrayBuffer: function(v) { return typeof ArrayBuffer !== 'undefined' && (v instanceof ArrayBuffer || (typeof SharedArrayBuffer !== 'undefined' && v instanceof SharedArrayBuffer)); },
  isDataView: function(v) { return typeof DataView !== 'undefined' && v instanceof DataView; },
  isTypedArray: function(v) { return typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView(v) && !(v instanceof DataView); },
  isMap: function(v) { return v instanceof Map; },
  isSet: function(v) { return v instanceof Set; },
  isWeakMap: function(v) { return v instanceof WeakMap; },
  isWeakSet: function(v) { return v instanceof WeakSet; },
  isBoxedPrimitive: function(v) { var tag = Object.prototype.toString.call(v); return v instanceof Number || v instanceof String || v instanceof Boolean || tag === '[object BigInt]' || tag === '[object Symbol]'; }
});
exports.isDeepStrictEqual = function(a, b) {
  var pairs = [];
  function equal(x, y) {
    if (Object.is(x, y)) return true;
    if (!x || !y || typeof x !== 'object' || typeof y !== 'object') return false;
    if (Object.getPrototypeOf(x) !== Object.getPrototypeOf(y)) return false;
    for (var i = 0; i < pairs.length; i++) if (pairs[i][0] === x) return pairs[i][1] === y;
    pairs.push([x, y]);
    if (x instanceof Date) return y instanceof Date && x.getTime() === y.getTime();
    if (x instanceof RegExp) return y instanceof RegExp && x.source === y.source && x.flags === y.flags;
    if (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView(x)) {
      if (!ArrayBuffer.isView(y) || x.constructor !== y.constructor || x.byteLength !== y.byteLength) return false;
      var xv = new Uint8Array(x.buffer, x.byteOffset, x.byteLength), yv = new Uint8Array(y.buffer, y.byteOffset, y.byteLength);
      return xv.every(function(v, i) { return v === yv[i]; });
    }
    if (typeof ArrayBuffer !== 'undefined' && x instanceof ArrayBuffer) {
      if (!(y instanceof ArrayBuffer) || x.byteLength !== y.byteLength) return false;
      var xb = new Uint8Array(x), yb = new Uint8Array(y);
      return xb.every(function(v, i) { return v === yb[i]; });
    }
    if (x instanceof Map) {
      if (!(y instanceof Map) || x.size !== y.size) return false;
      var leftEntries = Array.from(x.entries()), rightEntries = Array.from(y.entries()), usedEntries = [];
      for (var mi = 0; mi < leftEntries.length; mi++) {
        var foundEntry = false;
        for (var mj = 0; mj < rightEntries.length; mj++) {
          if (usedEntries[mj]) continue;
          var pairCount = pairs.length;
          if (equal(leftEntries[mi][0], rightEntries[mj][0]) && equal(leftEntries[mi][1], rightEntries[mj][1])) {
            usedEntries[mj] = true; foundEntry = true; break;
          }
          pairs.length = pairCount;
        }
        if (!foundEntry) return false;
      }
      return true;
    }
    if (x instanceof Set) {
      if (!(y instanceof Set) || x.size !== y.size) return false;
      var leftValues = Array.from(x), rightValues = Array.from(y), usedValues = [];
      for (var si = 0; si < leftValues.length; si++) {
        var foundValue = false;
        for (var sj = 0; sj < rightValues.length; sj++) {
          if (usedValues[sj]) continue;
          var savedPairs = pairs.length;
          if (equal(leftValues[si], rightValues[sj])) { usedValues[sj] = true; foundValue = true; break; }
          pairs.length = savedPairs;
        }
        if (!foundValue) return false;
      }
      return true;
    }
    var keysX = Reflect.ownKeys(x), keysY = Reflect.ownKeys(y);
    if (keysX.length !== keysY.length) return false;
    return keysX.every(function(k) { return Object.prototype.hasOwnProperty.call(y, k) && equal(x[k], y[k]); });
  }
  return equal(a, b);
};
exports.promisify = function(fn) {
  if (typeof fn !== 'function') throw new TypeError('"original" argument must be a function');
  var custom = exports.promisify.custom && fn[exports.promisify.custom];
  if (custom) return custom;
  return function() {
    var self = this, args = Array.prototype.slice.call(arguments);
    return new Promise(function(resolve, reject) {
      fn.apply(self, args.concat(function(error, value) { if (error) reject(error); else resolve(value); }));
    });
  };
};
exports.callbackify = function(fn) {
  if (typeof fn !== 'function') throw new TypeError('"original" argument must be a function');
  return function() {
    var self = this, args = Array.prototype.slice.call(arguments), callback = args.pop();
    if (typeof callback !== 'function') throw new TypeError('"callback" argument must be a function');
    Promise.resolve().then(function() { return fn.apply(self, args); }).then(function(value) { callback(null, value); }, function(error) {
      if (!error) { var wrapped = new Error('Promise was rejected with a falsy value'); wrapped.reason = error; error = wrapped; }
      callback(error);
    });
  };
};
exports.promisify.custom = typeof Symbol === 'function' && Symbol.for ? Symbol.for('nodejs.util.promisify.custom') : undefined;
exports.callbackify.custom = typeof Symbol === 'function' && Symbol.for ? Symbol.for('nodejs.util.callbackify.custom') : undefined;
})(module, module.exports);

export default module.exports;
export const { inherits, isArray, isBuffer, isDeepStrictEqual, format, formatWithOptions, inspect, deprecate, debuglog, types, promisify, callbackify, parseArgs, MIMEType, MIMEParams, isBoolean, isDate, isError, isFunction, isNull, isNullOrUndefined, isNumber, isObject, isPrimitive, isRegExp, isString, isUndefined, stripVTControlCharacters } = module.exports;
