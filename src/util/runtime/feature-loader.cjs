'use strict';
const path = require('node:path');
const registry = require('./feature-registry.cjs');

class FeatureResolutionError extends Error {
  constructor(name, feature, message, details = {}) {
    super(message);
    this.name = name;
    this.feature = feature;
    this.domain = details.domain || String(feature).split('.')[0];
    this.code = name === 'NotImplementedError' ? 'ERR_CROSSJS_NOT_IMPLEMENTED' : 'ERR_CROSSJS_OUT_OF_SCOPE';
  }
}
class NotImplementedError extends FeatureResolutionError {
  constructor(feature, details) { super('NotImplementedError', feature, 'CrossJS has not implemented "' + feature + '" yet.', details); }
}
class OutOfScopeError extends FeatureResolutionError {
  constructor(feature, details) { super('OutOfScopeError', feature, 'The feature "' + feature + '" is outside the scope of CrossJS.', details); }
}
function validate(feature) {
  const entry = registry[feature];
  if (!entry || entry.status === 'out-of-scope') throw new OutOfScopeError(feature, entry);
  if (entry.status !== 'implemented') throw new NotImplementedError(feature, entry);
  return entry;
}
function valueAtPath(root, pathName) {
  return pathName.split('.').reduce((value, key) => value == null ? undefined : value[key], root);
}
function hasWebCore(root) {
  return ['AbortController','AbortSignal','TextEncoder','TextDecoder','URL','URLSearchParams','fetch','Headers','Request','Response','ReadableStream','WritableStream','TransformStream']
    .every(name => typeof root[name] === 'function');
}
function hasWebAll(root) {
  return hasWebCore(root) && ['Blob','File','FormData'].every(name => typeof root[name] === 'function');
}
function nativeGlobal(name, root) {
  return name === 'path' || name === 'process' ? !!root[name] : typeof root[name] === 'function';
}
function hasNativeFeature(entry, root) {
  if (entry.installer === 'web-all') return hasWebAll(root);
  if (entry.installer === 'web-core') return hasWebCore(root);
  if (entry.installer === 'web-dom') return !!(root.document && typeof root.document.createElement === 'function');
  if (entry.native) {
    const paths = Array.isArray(entry.native) ? entry.native : [entry.native];
    return paths.every(path => {
      const value = valueAtPath(root, path);
      return path === '__core-js_shared__' ? !!value : typeof value === 'function';
    });
  }
  if (!entry.globals || entry.globals.length === 0) return false;
  return entry.globals.every(name => {
    const descriptor = Object.getOwnPropertyDescriptor(root, name);
    if (descriptor && descriptor.get && descriptor.get.__crossjsLazy) return false;
    return nativeGlobal(name, root);
  });
}
function createFeatureRuntime(options = {}) {
  const target = options.global || (typeof globalThis !== 'undefined' ? globalThis : {});
  const cache = new Map();
  function loadFeature(feature) {
    const entry = validate(feature);
    if (!cache.has(feature)) {
      const filename = path.resolve(__dirname, '../..', entry.cjs);
      cache.set(feature, require(filename));
    }
    return cache.get(feature);
  }
  function applyFeature(feature, loaded, root, installOptions) {
    const entry = validate(feature);
    const globals = entry.globals || [];
    for (const name of globals) {
      const descriptor = Object.getOwnPropertyDescriptor(root, name);
      if (!(descriptor && descriptor.get && descriptor.get.__crossjsLazy) && name in root) continue;
      const value = Object.prototype.hasOwnProperty.call(loaded, name)
        ? loaded[name]
        : (name === 'path' || name === 'process' ? loaded : undefined);
      if (value !== undefined) Object.defineProperty(root, name, {
        configurable: true, writable: true, enumerable: true, value
      });
    }
    switch (entry.installer) {
      case 'node-buffer': if (!root.Buffer) root.Buffer = loaded; break;
      case 'node-events': if (!root.EventEmitter) root.EventEmitter = loaded; break;
      case 'node-process': if (!root.process) root.process = loaded; break;
      case 'node-path': if (!root.path) root.path = loaded; break;
      case 'node-stream':
        for (const [name, value] of Object.entries(loaded)) if (!root[name]) root[name] = value;
        break;
      case 'node-timers':
        if (!root.setImmediate) root.setImmediate = loaded.setImmediate;
        if (!root.clearImmediate) root.clearImmediate = loaded.clearImmediate;
        break;
      case 'web-all': return loaded.installAll(root, installOptions || {});
      case 'web-core': return loaded.installAll(root, Object.assign({ skipDom: true, skipObservers: true, skipHeavy: true }, installOptions || {}));
      case 'web-dom':
        return Promise.resolve(loaded.load()).then(api => {
          if (typeof api.installDomMin === 'function') api.installDomMin(root);
        });
      default:
        if (typeof loaded.install === 'function') return loaded.install(root, installOptions || {});
    }
    return loaded;
  }
  function installFeature(feature, installOptions = {}) {
    const entry = validate(feature);
    if (entry.installer && entry.installer.startsWith('web-')) {
      throw new Error('Feature ' + feature + ' requires installFeatureAsync()');
    }
    const root = installOptions.global || target;
    if (hasNativeFeature(entry, root)) return undefined;
    const loaded = loadFeature(feature);
    applyFeature(feature, loaded, root, installOptions);
    return loaded;
  }
  async function installFeatureAsync(feature, installOptions = {}) {
    const entry = validate(feature);
    const root = installOptions.global || target;
    if (hasNativeFeature(entry, root)) return undefined;
    const loaded = loadFeature(feature);
    await applyFeature(feature, loaded, root, installOptions);
    return loaded;
  }
  function installLazyGlobals(features = Object.keys(registry).filter(key => registry[key].status === 'implemented' && registry[key].globals && registry[key].globals.length)) {
    const installed = [];
    for (const feature of features) {
      const entry = validate(feature);
      for (const name of entry.globals || []) {
        if (name in target) continue;
        const descriptor = Object.getOwnPropertyDescriptor(target, name);
        if (descriptor && !descriptor.configurable) continue;
        function getter() { installFeature(feature); return target[name]; }
        getter.__crossjsLazy = true;
        Object.defineProperty(target, name, {
          configurable: true, enumerable: true, get: getter,
          set(value) { Object.defineProperty(target, name, { configurable: true, enumerable: true, writable: true, value }); }
        });
        installed.push(name);
      }
    }
    return { global: target, installed };
  }
  function featureStatus(feature) {
    const entry = registry[feature];
    return { feature, status: !entry || entry.status === 'out-of-scope' ? 'out-of-scope' : entry.status, domain: entry && entry.domain };
  }
  return { registry, loadFeature, installFeature, installFeatureAsync, ensureFeature: installFeature, ensureFeatures: features => features.map(feature => installFeature(feature)), installLazyGlobals, featureStatus, global: target };
}
module.exports = { registry, createFeatureRuntime, FeatureResolutionError, NotImplementedError, OutOfScopeError };
