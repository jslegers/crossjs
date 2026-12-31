import { registry } from './feature-registry.mjs';
import { loaders } from './feature-loaders.mjs';

export class FeatureResolutionError extends Error {
  constructor(name, feature, message, details = {}) {
    super(message);
    this.name = name;
    this.feature = feature;
    this.domain = details.domain || String(feature).split('.')[0];
    this.code = name === 'NotImplementedError' ? 'ERR_CROSSJS_NOT_IMPLEMENTED' : 'ERR_CROSSJS_OUT_OF_SCOPE';
  }
}
export class NotImplementedError extends FeatureResolutionError {
  constructor(feature, details) { super('NotImplementedError', feature, 'CrossJS has not implemented "' + feature + '" yet.', details); }
}
export class OutOfScopeError extends FeatureResolutionError {
  constructor(feature, details) { super('OutOfScopeError', feature, 'The feature "' + feature + '" is outside the scope of CrossJS.', details); }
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
  return !!(entry.globals && entry.globals.length) && entry.globals.every(name => nativeGlobal(name, root));
}
function validate(feature) {
  const entry = registry[feature];
  if (!entry || entry.status === 'out-of-scope') throw new OutOfScopeError(feature, entry);
  if (entry.status !== 'implemented') throw new NotImplementedError(feature, entry);
  return entry;
}
export function createFeatureRuntime(options = {}) {
  const target = options.global || globalThis;
  const cache = new Map();
  async function loadFeature(feature) {
    validate(feature);
    if (!cache.has(feature)) {
      const loader = loaders[feature];
      if (!loader) throw new NotImplementedError(feature, { reason: 'No ESM loader is registered.' });
      const pending = loader().catch(error => { cache.delete(feature); throw error; });
      cache.set(feature, pending);
    }
    return cache.get(feature);
  }
  async function installFeature(feature, installOptions = {}) {
    const entry = validate(feature);
    const root = installOptions.global || target;
    if (hasNativeFeature(entry, root)) return undefined;
    const loaded = await loadFeature(feature);
    for (const name of entry.globals || []) {
      if (name in root) continue;
      const value = Object.prototype.hasOwnProperty.call(loaded, name)
        ? loaded[name]
        : (name === 'path' || name === 'process' ? loaded.default : undefined);
      if (value !== undefined) Object.defineProperty(root, name, {
        configurable: true, writable: true, enumerable: true, value
      });
    }
    switch (entry.installer) {
      case 'node-buffer': if (!root.Buffer) root.Buffer = loaded.default; break;
      case 'node-events': if (!root.EventEmitter) root.EventEmitter = loaded.default; break;
      case 'node-process': if (!root.process) root.process = loaded.default; break;
      case 'node-path': if (!root.path) root.path = loaded.default; break;
      case 'node-stream':
        for (const [name, value] of Object.entries(loaded.default || {})) if (!root[name]) root[name] = value;
        break;
      case 'node-timers':
        if (!root.setImmediate) root.setImmediate = (loaded.default || loaded).setImmediate;
        if (!root.clearImmediate) root.clearImmediate = (loaded.default || loaded).clearImmediate;
        break;
      case 'web-all': await loaded.installAll(root, installOptions); break;
      case 'web-core': await loaded.installAll(root, { skipDom: true, skipObservers: true, skipHeavy: true, ...installOptions }); break;
      case 'web-dom': if (typeof loaded.installDomMin === 'function') loaded.installDomMin(root); break;
      default: if (typeof loaded.install === 'function') await loaded.install(root, installOptions);
    }
    return loaded;
  }
  async function loadFeatures(features) { return Promise.all(features.map(loadFeature)); }
  async function ensureFeatures(features) { return Promise.all(features.map(feature => installFeature(feature))); }
  // ESM cannot synchronously resolve a dynamic import from a property getter.
  // This compatibility method therefore remains an explicit asynchronous install.
  async function installLazyGlobals(features = Object.keys(registry).filter(key => registry[key].status === 'implemented' && registry[key].globals && registry[key].globals.length)) {
    return ensureFeatures(features);
  }
  function featureStatus(feature) {
    const entry = registry[feature];
    return { feature, status: !entry || entry.status === 'out-of-scope' ? 'out-of-scope' : entry.status, domain: entry && entry.domain };
  }
  return { registry, loadFeature, loadFeatures, installFeature, ensureFeature: installFeature, ensureFeatures, installLazyGlobals, featureStatus, global: target };
}
export { registry };
export default { createFeatureRuntime, registry, FeatureResolutionError, NotImplementedError, OutOfScopeError };
