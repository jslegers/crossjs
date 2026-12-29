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

var arrayAt = require('./polyfills/es/array-at.cjs');
var objectHasOwn = require('./polyfills/es/object-has-own.cjs');
var stringReplaceAll = require('./polyfills/es/string-replace-all.cjs');
var promiseWithResolvers = require('./polyfills/es/promise-with-resolvers.cjs');
var arrayToReversed = require('./polyfills/es/array-to-reversed.cjs');
var arrayToSorted = require('./polyfills/es/array-to-sorted.cjs');
var arrayToSpliced = require('./polyfills/es/array-to-spliced.cjs');
var arrayWith = require('./polyfills/es/array-with.cjs');
var objectGroupBy = require('./polyfills/es/object-group-by.cjs');
var mapGroupBy = require('./polyfills/es/map-group-by.cjs');
var promiseTry = require('./polyfills/es/promise-try.cjs');
var EventEmitter = require('./polyfills/node/events.cjs');
var BufferCompat = require('./polyfills/node/buffer.cjs');
var textEncoder = require('./polyfills/web/text-encoding.cjs');
var abortController = require('./polyfills/web/abort-controller.cjs');
var webURL = require('./polyfills/web/url.cjs');
var webStreams = require('./polyfills/web/streams.cjs');
var webFetch = require('./polyfills/web/fetch.cjs');
var webBlob = require('./polyfills/web/blob.cjs');
var webFormData = require('./polyfills/web/form-data.cjs');
var pathCompat = require('./polyfills/node/path.cjs');
var timersCompat = require('./polyfills/node/timers.cjs');

var streamNode = require('./polyfills/node/stream.cjs');
var processNode = require('./polyfills/node/process.cjs');
var utilNode = require('./polyfills/node/util.cjs');
var osNode = require('./polyfills/node/os.cjs');
var stringDecoderNode = require('./polyfills/node/string-decoder.cjs');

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
  'node.path': { detect: function (g) { return !!(g.process && g.process.versions && g.process.versions.node); }, install: function (root) { if (!root.path) root.path = pathCompat; }, path: pathCompat },
  'node.timers': { detect: function (g) { return typeof g.setTimeout === 'function'; }, install: function (root) { if (!root.setImmediate) root.setImmediate = timersCompat.setImmediate; if (!root.clearImmediate) root.clearImmediate = timersCompat.clearImmediate; }, timers: timersCompat }
};

function getGlobal() {
  if (typeof globalThis !== 'undefined') return globalThis;
  if (typeof self !== 'undefined') return self;
  if (typeof window !== 'undefined') return window;
  if (typeof global !== 'undefined') return global;
  return {};
}

/**
 * Detect registered features against the current global environment.
 * @publicApi
 * @function detect
 * @returns {Object<string,boolean>} Feature detection map.
 */
function detect() {
  var g = getGlobal();
  var result = {};
  Object.keys(polyfills).forEach(function (key) {
    var p = polyfills[key];
    result[key] = typeof p.detect === 'function' ? p.detect(g) : false;
  });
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
  var selected = options.features || Object.keys(polyfills);
  var installed = [];
  selected.forEach(function (key) {
    var p = polyfills[key];
    if (!p) throw new Error('Unknown CrossJS feature: ' + key);
    if (typeof p.install === 'function') {
      p.install(g, options);
      installed.push(key);
    }
  });
  return { global: g, installed: installed };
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
 * Report environment and native API availability.
 * @publicApi
 * @function capabilities
 * @returns {Object} Environment, feature and native capability report.
 */
function capabilities() {
  var g = getGlobal();
  return {
    version: version,
    environment: typeof process !== 'undefined' && process.versions && process.versions.node ? 'node' :
      (typeof document !== 'undefined' ? 'browser' : 'unknown'),
    features: detect(),
    native: {
      fetch: typeof g.fetch === 'function',
      streams: typeof g.ReadableStream === 'function',
      crypto: !!(g.crypto && g.crypto.subtle),
      filesystem: typeof process !== 'undefined' && !!(process.versions && process.versions.node)
    }
  };
}

function loadWeb() { return import('../modules/web/index.mjs'); }

module.exports = {
  version: version,
  loadWeb: loadWeb,
  installWeb: function (target, options) { return loadWeb().then(function (api) { return api.installAll(target || getGlobal(), options || {}); }); },
  ensureWeb: function (target, options) { return loadWeb().then(function (api) { return api.ensurePlatform(target || getGlobal(), options || {}); }); },
  install: install,
  uninstall: uninstall,
  detect: detect,
  capabilities: capabilities,
  polyfills: polyfills,
  URL: webURL.URL, URLSearchParams: webURL.URLSearchParams,
  ReadableStream: webStreams.ReadableStream, WritableStream: webStreams.WritableStream, TransformStream: webStreams.TransformStream,
  fetch: webFetch.fetch, Headers: webFetch.Headers, Request: webFetch.Request, Response: webFetch.Response,
  EventEmitter: EventEmitter, Buffer: BufferCompat, AbortController: abortController.AbortController, AbortSignal: abortController.AbortSignal,
  TextEncoder: textEncoder.TextEncoder, TextDecoder: textEncoder.TextDecoder,
  Stream: streamNode.Stream, Readable: streamNode.Readable, Writable: streamNode.Writable, Duplex: streamNode.Duplex, Transform: streamNode.Transform, PassThrough: streamNode.PassThrough,
  Blob: webBlob.Blob, File: webBlob.File, FormData: webFormData.FormData
};
