/**
 * CrossJS core public API.
 *
 * Installs selected registered compatibility features into a supplied realm or
 * the detected global object. Importing CrossJS never mutates globals by itself.
 * @module cross
 * @publicApi
 * @example
 * const crossjs = require('crossjs');
 * crossjs.install({ features: ['es.array.at', 'node.events'] });
 * const report = crossjs.capabilities();
 */

'use strict';

var version = '1.0.0-rc.21';

var arrayAt = require('./es/array-at.cjs');
var objectHasOwn = require('./es/object-has-own.cjs');
var stringReplaceAll = require('./es/string-replace-all.cjs');
var promiseWithResolvers = require('./es/promise-with-resolvers.cjs');
var arrayToReversed = require('./es/array-to-reversed.cjs');
var arrayToSorted = require('./es/array-to-sorted.cjs');
var arrayToSpliced = require('./es/array-to-spliced.cjs');
var arrayWith = require('./es/array-with.cjs');
var objectGroupBy = require('./es/object-group-by.cjs');
var mapGroupBy = require('./es/map-group-by.cjs');
var promiseTry = require('./es/promise-try.cjs');
var arrayClassic = require('./es/array-classic.cjs');
var objectClassic = require('./es/object-classic.cjs');
var numberMath = require('./es/number-math.cjs');
var stringClassic = require('./es/string-classic.cjs');
var functionBind = require('./es/function-bind.cjs');
var coreJS = require('./es/core-js.cjs');
var EventEmitter = require('./node/events.cjs');
var BufferCompat = require('./node/buffer.cjs');
var textEncoder = require('./web/polyfills/text-encoding.cjs');
var abortController = require('./web/polyfills/abort-controller.cjs');
var webURL = require('./web/polyfills/url.cjs');
var webStreams = require('./web/polyfills/streams.cjs');
var webFetch = require('./web/polyfills/fetch.cjs');
var webBlob = require('./web/polyfills/blob.cjs');
var webFormData = require('./web/polyfills/form-data.cjs');
var pathCompat = require('./node/path.cjs');
var timersCompat = require('./node/timers.cjs');

var streamNode = require('./node/stream.cjs');
var processNode = require('./node/process.cjs');
var utilNode = require('./node/util.cjs');
var osNode = require('./node/os.cjs');
var stringDecoderNode = require('./node/string-decoder.cjs');

var polyfills = {
  'es.array.at': arrayAt,
  'es.object.hasOwn': objectHasOwn,
  'es.string.replaceAll': stringReplaceAll,
  'es.promise.withResolvers': promiseWithResolvers,
  'es.array.toReversed': arrayToReversed,
  'es.array.toSorted': arrayToSorted,
  'es.array.toSpliced': arrayToSpliced,
  'es.array.with': arrayWith,
  'es.object.groupBy': objectGroupBy,
  'es.map.groupBy': mapGroupBy,
  'es.promise.try': promiseTry,
  'es.array.classic': arrayClassic,
  'es.object.classic': objectClassic,
  'es.number.math': numberMath,
  'es.string.classic': stringClassic,
  'es.function.bind': functionBind,
  'es.core-js': { detect: coreJS.detect, installAsync: coreJS.install, version: coreJS.version },
  'node.stream': { install: function (root) { Object.keys(streamNode).forEach(function (k) { if (!root[k]) root[k] = streamNode[k]; }); } },
  'node.process': { install: function (root) { if (!root.process) root.process = processNode; } },
  'node.util': utilNode,
  'node.os': osNode,
  'node.string-decoder': stringDecoderNode,
  'node.events': { install: function (root) { if (!root.EventEmitter) root.EventEmitter = EventEmitter; }, EventEmitter: EventEmitter },
  'node.buffer': { install: function (root) { if (!root.Buffer) root.Buffer = BufferCompat; }, Buffer: BufferCompat },
  'web.text-encoding': textEncoder,
  'web.abort-controller': abortController,
  'web.url': webURL,
  'web.streams': webStreams,
  'web.fetch': webFetch,
  'web.blob': webBlob,
  'web.form-data': webFormData,
  // Deep web integration mirrors the ESM registry. Loading the ESM web
  // implementation is asynchronous from CommonJS, so these use installAsync.
  'web.all': {
    detect: function () { return true; },
    installAsync: function (root, options) {
      return require('./web/index.cjs').installAll(root, options || {});
    }
  },
  'web.core': {
    detect: function () { return true; },
    installAsync: function (root, options) {
      var settings = Object.assign({ skipDom: true, skipObservers: true, skipHeavy: true }, options || {});
      return require('./web/index.cjs').installAll(root, settings);
    }
  },
  'web.dom': {
    detect: function () { return true; },
    installAsync: function (root) {
      return require('./web/index.cjs').load().then(function (api) {
        if (typeof api.installDomMin === 'function') api.installDomMin(root);
      });
    }
  },
  'node.path': { detect: function (g) { return !!(g.process && g.process.versions && g.process.versions.node); }, install: function (root) { if (!root.path) root.path = pathCompat; }, path: pathCompat },
  'node.timers': { detect: function (g) { return typeof g.setTimeout === 'function'; }, install: function (root) { if (!root.setImmediate) root.setImmediate = timersCompat.setImmediate; if (!root.clearImmediate) root.clearImmediate = timersCompat.clearImmediate; }, timers: timersCompat }
};

// Feature groups are descriptive aliases over the canonical registry. The
// global core-js bundle remains separately selectable because it is not
// realm-aware; ordinary groups contain only native-preserving installers.
var featureGroups = {
  es: Object.keys(polyfills).filter(function (key) { return key.indexOf('es.') === 0 && key !== 'es.core-js'; }).sort(),
  node: Object.keys(polyfills).filter(function (key) { return key.indexOf('node.') === 0; }).sort(),
  web: Object.keys(polyfills).filter(function (key) { return key.indexOf('web.') === 0 && key !== 'web.all' && key !== 'web.core' && key !== 'web.dom'; }).sort()
};
featureGroups.all = featureGroups.es.concat(featureGroups.node, featureGroups.web).sort();

function resolveFeatures(options, fallback) {
  var selected = [];
  if (Array.isArray(options.features)) selected = selected.concat(options.features);
  if (options.groups !== undefined) {
    var groups = Array.isArray(options.groups) ? options.groups : [options.groups];
    groups.forEach(function (name) {
      if (!Object.prototype.hasOwnProperty.call(featureGroups, name)) throw new Error('Unknown CrossJS feature group: ' + name);
      selected = selected.concat(featureGroups[name]);
    });
  }
  if (!Array.isArray(options.features) && options.groups === undefined) selected = fallback.slice();
  return selected.filter(function (name, index) { return selected.indexOf(name) === index; });
}

function getGlobal() {
  if (typeof globalThis !== 'undefined') return globalThis;
  if (typeof self !== 'undefined') return self;
  if (typeof window !== 'undefined') return window;
  if (typeof global !== 'undefined') return global;
  return {};
}

function isNodeRuntime(g) {
  return !!(g && g.process && g.process.versions && typeof g.process.versions.node === 'string');
}

function hasWebCore(g) {
  return !!(g &&
    typeof g.AbortController === 'function' &&
    typeof g.AbortSignal === 'function' &&
    typeof g.TextEncoder === 'function' &&
    typeof g.TextDecoder === 'function' &&
    typeof g.URL === 'function' &&
    typeof g.URLSearchParams === 'function' &&
    typeof g.fetch === 'function' &&
    typeof g.Headers === 'function' &&
    typeof g.Request === 'function' &&
    typeof g.Response === 'function' &&
    typeof g.ReadableStream === 'function' &&
    typeof g.WritableStream === 'function' &&
    typeof g.TransformStream === 'function');
}

function hasWebAll(g) {
  return hasWebCore(g) && typeof g.Blob === 'function' &&
    typeof g.File === 'function' && typeof g.FormData === 'function';
}

function detectFeature(name, feature, g) {
  if (name === 'web.all') return hasWebAll(g);
  if (name === 'web.core') return hasWebCore(g);
  if (name === 'web.dom') return !!(g && g.document &&
    typeof g.document.createElement === 'function');
  if (name.indexOf('node.') === 0) return isNodeRuntime(g);
  if (typeof feature.detect === 'function') {
    try { return !!feature.detect(g); } catch (_) { return false; }
  }
  return false;
}

/**
 * Detect registered native capabilities against a supplied realm or the current global environment.
 * A true result indicates API presence only; it does not assert behavioral conformance.
 * @param {Object} [target] Realm-like object to inspect.
 * @publicApi
 * @function detect
 * @returns {Object<string,boolean>} Feature detection map.
 */
function detect(target) {
  var g = target || getGlobal();
  var result = {};
  Object.keys(polyfills).forEach(function (key) {
    result[key] = detectFeature(key, polyfills[key], g);
  });
  result['web.headers'] = typeof g.Headers === 'function';
  result['web.broadcastChannel'] = typeof g.BroadcastChannel === 'function';
  return result;
}

/**
 * Install selected registered polyfills into a realm. Importing CrossJS alone never mutates globals.
 * @publicApi
 * @function install
 * @param {Object} [options] Options including `features` and `global`.
 * @returns {{global:Object,installed:string[]}} Installation report.
 */
function install(options) {
  options = options || {};
  var g = options.global || getGlobal();
  var selected = resolveFeatures(options, Object.keys(polyfills).filter(function (key) { return key.indexOf('web.') !== 0 && key !== 'es.core-js'; }));
  var installed = [];
  selected.forEach(function (key) {
    var p = polyfills[key];
    if (!p) throw new Error('Unknown CrossJS feature: ' + key);
    if (typeof p.installAsync === 'function') {
      throw new Error('Feature ' + key + ' requires installAsync()');
    }
    if (typeof p.install === 'function') {
      p.install(g, options);
      installed.push(key);
    }
  });
  return { global: g, installed: installed };
}

/**
 * Install selected features, awaiting asynchronous installers such as core-js ESM.
 * @publicApi
 * @function installAsync
 * @param {Object} [options] Feature selection and target realm.
 * @returns {Promise<{global:Object,installed:string[]}>}
 */
function installAsync(options) {
  options = options || {};
  var g = options.global || getGlobal();
  var selected = resolveFeatures(options, Object.keys(polyfills).filter(function (key) { return key.indexOf('web.') !== 0 && key !== 'es.core-js'; }));
  var installed = [];
  return selected.reduce(function (chain, key) {
    return chain.then(function () {
      var p = polyfills[key];
      if (!p) throw new Error('Unknown CrossJS feature: ' + key);
      var result;
      if (typeof p.installAsync === 'function') result = p.installAsync(g, options);
      else if (typeof p.install === 'function') result = p.install(g, options);
      else return;
      return Promise.resolve(result).then(function () { installed.push(key); });
    });
  }, Promise.resolve()).then(function () {
    return { global: g, installed: installed };
  });
}

/**
 * Invoke uninstall hooks for selected features where provided.
 * @publicApi
 * @function uninstall
 * @param {Object} [options] Feature and realm selection.
 */
function uninstall(options) {
  options = options || {};
  var g = options.global || getGlobal();
  var selected = options.features || Object.keys(polyfills);
  selected.forEach(function (key) {
    var p = polyfills[key];
    if (p && typeof p.uninstall === 'function') p.uninstall(g);
  });
}

/**
 * Report environment and native API availability for the supplied realm or current global environment.
 * @param {Object} [target] Realm-like object to inspect.
 * @publicApi
 * @function capabilities
 * @returns {Object} Environment, feature and native capability report.
 */
function capabilities(target) {
  var g = target || getGlobal();
  var node = isNodeRuntime(g);
  return {
    version: version,
    environment: node ? 'node' : (g.document ? 'browser' : 'unknown'),
    features: detect(g),
    native: {
      fetch: typeof g.fetch === 'function',
      streams: typeof g.ReadableStream === 'function',
      crypto: !!(g.crypto && g.crypto.subtle),
      webAssembly: typeof g.WebAssembly === 'object',
      filesystem: node
    }
  };
}

function loadWeb() { return import('./web/index.mjs'); }

module.exports = {
  version: version,
  loadWeb: loadWeb,
  installWeb: function (target, options) { return loadWeb().then(function (api) { return api.installAll(target || getGlobal(), options || {}); }); },
  ensureWeb: function (target, options) { return loadWeb().then(function (api) { return api.ensurePlatform(target || getGlobal(), options || {}); }); },
  install: install,
  installAsync: installAsync,
  installGroup: function (group, options) { options = options || {}; var next = {}; Object.keys(options).forEach(function (key) { next[key] = options[key]; }); next.groups = [group]; return install(next); },
  featureGroups: featureGroups,
  featureInstallers: polyfills,
  uninstall: uninstall,
  detect: detect,
  capabilities: capabilities,
  coreJS: coreJS,
  polyfills: polyfills,
  URL: webURL.URL, URLSearchParams: webURL.URLSearchParams,
  ReadableStream: webStreams.ReadableStream, WritableStream: webStreams.WritableStream, TransformStream: webStreams.TransformStream,
  fetch: webFetch.fetch, Headers: webFetch.Headers, Request: webFetch.Request, Response: webFetch.Response,
  EventEmitter: EventEmitter, Buffer: BufferCompat, AbortController: abortController.AbortController, AbortSignal: abortController.AbortSignal,
  TextEncoder: textEncoder.TextEncoder, TextDecoder: textEncoder.TextDecoder,
  Stream: streamNode.Stream, Readable: streamNode.Readable, Writable: streamNode.Writable, Duplex: streamNode.Duplex, Transform: streamNode.Transform, PassThrough: streamNode.PassThrough,
  Blob: webBlob.Blob, File: webBlob.File, FormData: webFormData.FormData
};
