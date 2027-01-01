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

var version = '0.1.0-0.dev.0';
var featureRuntime = require('./util/runtime/feature-loader.cjs').createFeatureRuntime();
var registry = featureRuntime.registry;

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
function valueAtPath(root, path) {
  return path.split('.').reduce(function (value, key) { return value == null ? undefined : value[key]; }, root);
}
function nativeGlobal(name, root) {
  return name === 'path' || name === 'process' ? !!root[name] : typeof root[name] === 'function';
}
function nativeAvailable(entry, root) {
  if (entry.native) {
    var paths = Array.isArray(entry.native) ? entry.native : [entry.native];
    return paths.every(function (path) {
      var value = valueAtPath(root, path);
      return path === '__core-js_shared__' ? !!value : typeof value === 'function';
    });
  }
  if (entry.globals && entry.globals.length) return entry.globals.every(function (name) { return nativeGlobal(name, root); });
  return false;
}
function hasWebCore(g) {
  return !!(g &&
    typeof g.AbortController === 'function' && typeof g.AbortSignal === 'function' &&
    typeof g.TextEncoder === 'function' && typeof g.TextDecoder === 'function' &&
    typeof g.URL === 'function' && typeof g.URLSearchParams === 'function' &&
    typeof g.fetch === 'function' && typeof g.Headers === 'function' &&
    typeof g.Request === 'function' && typeof g.Response === 'function' &&
    typeof g.ReadableStream === 'function' && typeof g.WritableStream === 'function' &&
    typeof g.TransformStream === 'function');
}
function hasWebAll(g) {
  return hasWebCore(g) && typeof g.Blob === 'function' && typeof g.File === 'function' && typeof g.FormData === 'function';
}
function detectFeature(name, entry, g) {
  if (name === 'web.all') return hasWebAll(g);
  if (name === 'web.core') return hasWebCore(g);
  if (name === 'web.dom') return !!(g && g.document && typeof g.document.createElement === 'function');
  if (entry.domain === 'node') return isNodeRuntime(g);
  return nativeAvailable(entry, g);
}
function nativeReady(name, entry, g) {
  if (entry.installer === 'core-js') return false;
  if (name === 'web.all' || name === 'web.core' || name === 'web.dom') return detectFeature(name, entry, g);
  if (entry.domain === 'node') return !!(entry.globals && entry.globals.length) && entry.globals.every(function (key) { return nativeGlobal(key, g); });
  return nativeAvailable(entry, g);
}

var featureNames = Object.keys(registry).filter(function (name) { return registry[name].root; });
var polyfills = {};
featureNames.forEach(function (name) {
  Object.defineProperty(polyfills, name, {
    configurable: false,
    enumerable: true,
    get: function () { return getInstaller(name); }
  });
});

var installerCache = Object.create(null);
function getInstaller(name) {
  if (Object.prototype.hasOwnProperty.call(installerCache, name)) return installerCache[name];
  var entry = registry[name];
  var loaded = name === 'node.stream' && !isNodeRuntime(getGlobal())
    ? require('./node/stream-browser.cjs')
    : featureRuntime.loadFeature(name);
  var installer;
  switch (entry.installer) {
    case 'core-js':
      installer = { detect: loaded.detect, installAsync: loaded.install, version: loaded.version };
      break;
    case 'node-buffer':
      installer = { Buffer: loaded, install: function (root) { if (!root.Buffer) root.Buffer = loaded; } };
      break;
    case 'node-events':
      installer = { EventEmitter: loaded, install: function (root) { if (!root.EventEmitter) root.EventEmitter = loaded; } };
      break;
    case 'node-process':
      installer = { process: loaded, install: function (root) { if (!root.process) root.process = loaded; } };
      break;
    case 'node-path':
      installer = { path: loaded, install: function (root) { if (!root.path) root.path = loaded; } };
      break;
    case 'node-stream':
      installer = Object.assign({}, loaded, { install: function (root) {
        Object.keys(loaded).forEach(function (key) { if (!root[key]) root[key] = loaded[key]; });
      } });
      break;
    case 'node-timers':
      installer = Object.assign({}, loaded, { install: function (root) {
        if (!root.setImmediate) root.setImmediate = loaded.setImmediate;
        if (!root.clearImmediate) root.clearImmediate = loaded.clearImmediate;
      } });
      break;
    case 'web-all':
      installer = { detect: function () { return true; }, installAsync: function (root, options) { return loaded.installAll(root, options || {}); } };
      break;
    case 'web-core':
      installer = { detect: function () { return true; }, installAsync: function (root, options) {
        var settings = Object.assign({ skipDom: true, skipObservers: true, skipHeavy: true }, options || {});
        return loaded.installAll(root, settings);
      } };
      break;
    case 'web-dom':
      installer = { detect: function () { return true; }, installAsync: function (root) {
        return Promise.resolve(loaded.load()).then(function (api) {
          if (typeof api.installDomMin === 'function') api.installDomMin(root);
        });
      } };
      break;
    default:
      installer = loaded;
  }
  installerCache[name] = installer;
  return installer;
}

var featureGroups = {
  es: featureNames.filter(function (key) { return key.indexOf('es.') === 0 && key !== 'es.core-js'; }).sort(),
  node: featureNames.filter(function (key) { return key.indexOf('node.') === 0; }).sort(),
  web: featureNames.filter(function (key) { return key.indexOf('web.') === 0 && ['web.all', 'web.core', 'web.dom'].indexOf(key) === -1; }).sort()
};
featureGroups.all = featureGroups.es.concat(featureGroups.node, featureGroups.web).sort();
Object.keys(featureGroups).forEach(function (key) { Object.freeze(featureGroups[key]); });
Object.freeze(featureGroups);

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
  featureNames.forEach(function (key) { result[key] = detectFeature(key, registry[key], g); });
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
  var fallback = featureNames.filter(function (key) { return registry[key].domain !== 'web' && key !== 'es.core-js'; });
  var selected = resolveFeatures(options, fallback);
  var installed = [];
  selected.forEach(function (key) {
    var entry = registry[key];
    if (!entry || !entry.root) throw new Error('Unknown CrossJS feature: ' + key);
    if (nativeReady(key, entry, g)) { installed.push(key); return; }
    var p = polyfills[key];
    if (!p) throw new Error('Unknown CrossJS feature: ' + key);
    if (typeof p.installAsync === 'function') throw new Error('Feature ' + key + ' requires installAsync()');
    if (typeof p.install === 'function') { p.install(g, options); installed.push(key); }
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
  var fallback = featureNames.filter(function (key) { return registry[key].domain !== 'web' && key !== 'es.core-js'; });
  var selected = resolveFeatures(options, fallback);
  var installed = [];
  return selected.reduce(function (chain, key) {
    return chain.then(function () {
      var entry = registry[key];
      if (!entry || !entry.root) throw new Error('Unknown CrossJS feature: ' + key);
      if (nativeReady(key, entry, g)) { installed.push(key); return; }
      var p = polyfills[key];
      if (!p) throw new Error('Unknown CrossJS feature: ' + key);
      var result;
      if (typeof p.installAsync === 'function') result = p.installAsync(g, options);
      else if (typeof p.install === 'function') result = p.install(g, options);
      else return;
      return Promise.resolve(result).then(function () { installed.push(key); });
    });
  }, Promise.resolve()).then(function () { return { global: g, installed: installed }; });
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
  var selected = options.features || featureNames;
  selected.forEach(function (key) {
    if (!Object.prototype.hasOwnProperty.call(polyfills, key)) return;
    var p = polyfills[key];
    if (p && typeof p.uninstall === 'function') p.uninstall(g);
  });
}
/**
 * Report environment and native API availability.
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
function exportFrom(feature, name) {
  var loaded = feature === 'node.stream' && !isNodeRuntime(getGlobal())
    ? require('./node/stream-browser.cjs')
    : featureRuntime.loadFeature(feature);
  if (name === 'default') return loaded;
  return loaded[name];
}

var api = {
  version: version,
  loadWeb: loadWeb,
  installWeb: function (target, options) { return loadWeb().then(function (web) { return web.installAll(target || getGlobal(), options || {}); }); },
  ensureWeb: function (target, options) { return loadWeb().then(function (web) { return web.ensurePlatform(target || getGlobal(), options || {}); }); },
  install: install,
  installAsync: installAsync,
  installGroup: function (group, options) { var next = Object.assign({}, options || {}, { groups: [group] }); return install(next); },
  featureGroups: featureGroups,
  uninstall: uninstall,
  detect: detect,
  capabilities: capabilities
};
Object.defineProperties(api, {
  featureInstallers: { enumerable: true, get: function () { return polyfills; } },
  polyfills: { enumerable: true, get: function () { return polyfills; } },
  coreJS: { enumerable: true, get: function () { return exportFrom('es.core-js', 'default'); } },
  URL: { enumerable: true, get: function () { return exportFrom('web.url', 'URL'); } },
  URLSearchParams: { enumerable: true, get: function () { return exportFrom('web.url', 'URLSearchParams'); } },
  ReadableStream: { enumerable: true, get: function () { return exportFrom('web.streams', 'ReadableStream'); } },
  WritableStream: { enumerable: true, get: function () { return exportFrom('web.streams', 'WritableStream'); } },
  TransformStream: { enumerable: true, get: function () { return exportFrom('web.streams', 'TransformStream'); } },
  fetch: { enumerable: true, get: function () { return exportFrom('web.fetch', 'fetch'); } },
  Headers: { enumerable: true, get: function () { return exportFrom('web.fetch', 'Headers'); } },
  Request: { enumerable: true, get: function () { return exportFrom('web.fetch', 'Request'); } },
  Response: { enumerable: true, get: function () { return exportFrom('web.fetch', 'Response'); } },
  EventEmitter: { enumerable: true, get: function () { return exportFrom('node.events', 'default'); } },
  Buffer: { enumerable: true, get: function () { return exportFrom('node.buffer', 'default'); } },
  AbortController: { enumerable: true, get: function () { return exportFrom('web.abort-controller', 'AbortController'); } },
  AbortSignal: { enumerable: true, get: function () { return exportFrom('web.abort-controller', 'AbortSignal'); } },
  TextEncoder: { enumerable: true, get: function () { return exportFrom('web.text-encoding', 'TextEncoder'); } },
  TextDecoder: { enumerable: true, get: function () { return exportFrom('web.text-encoding', 'TextDecoder'); } },
  Stream: { enumerable: true, get: function () { return exportFrom('node.stream', 'Stream'); } },
  Readable: { enumerable: true, get: function () { return exportFrom('node.stream', 'Readable'); } },
  Writable: { enumerable: true, get: function () { return exportFrom('node.stream', 'Writable'); } },
  Duplex: { enumerable: true, get: function () { return exportFrom('node.stream', 'Duplex'); } },
  Transform: { enumerable: true, get: function () { return exportFrom('node.stream', 'Transform'); } },
  PassThrough: { enumerable: true, get: function () { return exportFrom('node.stream', 'PassThrough'); } },
  Blob: { enumerable: true, get: function () { return exportFrom('web.blob', 'Blob'); } },
  File: { enumerable: true, get: function () { return exportFrom('web.blob', 'File'); } },
  FormData: { enumerable: true, get: function () { return exportFrom('web.form-data', 'FormData'); } }
});
module.exports = api;
