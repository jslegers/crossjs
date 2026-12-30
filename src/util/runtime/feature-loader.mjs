/** ESM-native facade for the central CrossJS feature resolver. */
export class FeatureResolutionError extends Error {
  constructor(name, feature, message, details = {}) {
    super(message);
    this.name = name;
    this.feature = feature;
    this.domain = details.domain || String(feature).split('.')[0];
    this.code = name === 'NotImplementedError'
      ? 'ERR_CROSSJS_NOT_IMPLEMENTED'
      : 'ERR_CROSSJS_OUT_OF_SCOPE';
  }
}

export class NotImplementedError extends FeatureResolutionError {
  constructor(feature, details) {
    super(
      'NotImplementedError',
      feature,
      'CrossJS has not implemented "' + feature + '" yet.',
      details
    );
  }
}

export class OutOfScopeError extends FeatureResolutionError {
  constructor(feature, details) {
    super(
      'OutOfScopeError',
      feature,
      'The feature "' + feature + '" is outside the scope of CrossJS.',
      details
    );
  }
}

/*
 * Keep this registry aligned with feature-loader.cjs. The two entry points
 * intentionally remain runtime-native: ESM must not pull CommonJS into its
 * dependency graph, and CommonJS cannot synchronously import ESM.
 */
export const registry = Object.freeze({
  'es.array.at': { domain: 'es', status: 'implemented', module: '../../es/array-at.mjs', globals: [] },
  'es.object.hasOwn': { domain: 'es', status: 'implemented', module: '../../es/object-has-own.mjs', globals: [] },
  'es.string.replaceAll': { domain: 'es', status: 'implemented', module: '../../es/string-replace-all.mjs', globals: [] },
  'es.promise.withResolvers': { domain: 'es', status: 'implemented', module: '../../es/promise-with-resolvers.mjs', globals: [] },
  'node.buffer': { domain: 'node', status: 'implemented', module: '../../node/buffer.mjs', globals: ['Buffer'] },
  'node.events': { domain: 'node', status: 'implemented', module: '../../node/events.mjs', globals: ['EventEmitter'] },
  'node.path': { domain: 'node', status: 'implemented', module: '../../node/path.mjs', globals: ['path'] },
  'node.timers': { domain: 'node', status: 'implemented', module: '../../node/timers.mjs', globals: ['setImmediate', 'clearImmediate'] },
  'web.text-encoding': { domain: 'web', status: 'implemented', module: '../../web/polyfills/text-encoding.mjs', globals: ['TextEncoder', 'TextDecoder'] },
  'web.abort-controller': { domain: 'web', status: 'implemented', module: '../../web/polyfills/abort-controller.mjs', globals: ['AbortController', 'AbortSignal'] },
  'web.url': { domain: 'web', status: 'implemented', module: '../../web/polyfills/url.mjs', globals: ['URL', 'URLSearchParams'] },
  'web.streams': { domain: 'web', status: 'implemented', module: '../../web/polyfills/streams.mjs', globals: ['ReadableStream', 'WritableStream', 'TransformStream'] },
  'web.fetch': { domain: 'web', status: 'implemented', module: '../../web/polyfills/fetch.mjs', globals: ['fetch', 'Headers', 'Request', 'Response'] },
  'web.blob': { domain: 'web', status: 'implemented', module: '../../web/polyfills/blob.mjs', globals: ['Blob', 'File'] },
  'web.form-data': { domain: 'web', status: 'implemented', module: '../../web/polyfills/form-data.mjs', globals: ['FormData'] },
  'runtime.crypto': { domain: 'runtime', status: 'implemented', module: './crypto.mjs', globals: [] },
  'runtime.compression': { domain: 'runtime', status: 'implemented', module: './compression.mjs', globals: [] },
  'runtime.virtual-fs': { domain: 'runtime', status: 'implemented', module: './virtual-fs.mjs', globals: [] },
  'runtime.worker': { domain: 'runtime', status: 'implemented', module: './worker.mjs', globals: [] },
  'web.webgpu': { domain: 'web', status: 'planned' },
  'web.service-worker': { domain: 'web', status: 'planned' },
  'node.native-addon': { domain: 'node', status: 'out-of-scope' },
  'runtime.untrusted-eval': { domain: 'runtime', status: 'out-of-scope' }
});

const loaders = {
  'es.array.at': () => import('../../es/array-at.mjs'),
  'es.object.hasOwn': () => import('../../es/object-has-own.mjs'),
  'es.string.replaceAll': () => import('../../es/string-replace-all.mjs'),
  'es.promise.withResolvers': () => import('../../es/promise-with-resolvers.mjs'),
  'node.buffer': () => import('../../node/buffer.mjs'),
  'node.events': () => import('../../node/events.mjs'),
  'node.path': () => import('../../node/path.mjs'),
  'node.timers': () => import('../../node/timers.mjs'),
  'web.text-encoding': () => import('../../web/polyfills/text-encoding.mjs'),
  'web.abort-controller': () => import('../../web/polyfills/abort-controller.mjs'),
  'web.url': () => import('../../web/polyfills/url.mjs'),
  'web.streams': () => import('../../web/polyfills/streams.mjs'),
  'web.fetch': () => import('../../web/polyfills/fetch.mjs'),
  'web.blob': () => import('../../web/polyfills/blob.mjs'),
  'web.form-data': () => import('../../web/polyfills/form-data.mjs'),
  'runtime.crypto': () => import('./crypto.mjs'),
  'runtime.compression': () => import('./compression.mjs'),
  'runtime.virtual-fs': () => import('./virtual-fs.mjs'),
  'runtime.worker': () => import('./worker.mjs')
};

function validate(feature) {
  const entry = registry[feature];
  if (!entry || entry.status === 'out-of-scope') {
    throw new OutOfScopeError(feature, entry);
  }
  if (entry.status !== 'implemented') {
    throw new NotImplementedError(feature, entry);
  }
  return entry;
}

export function createFeatureRuntime(options = {}) {
  const target = options.global || globalThis;
  const cache = new Map();

  async function loadFeature(feature) {
    validate(feature);
    if (!cache.has(feature)) {
      const load = loaders[feature];
      if (!load) {
        throw new NotImplementedError(feature, {
          reason: 'No ESM loader is registered.'
        });
      }
      cache.set(feature, load().catch(error => {
        cache.delete(feature);
        throw error;
      }));
    }
    return cache.get(feature);
  }

  async function ensureFeature(feature) {
    const entry = validate(feature);
    const loaded = await loadFeature(feature);
    if (typeof loaded.install === 'function') {
      await loaded.install(target);
    }
    for (const name of entry.globals || []) {
      if (target[name] !== undefined) continue;
      const value = loaded[name] ?? (name === 'path' ? loaded.default : undefined);
      if (value !== undefined) {
        Object.defineProperty(target, name, {
          configurable: true,
          writable: true,
          enumerable: true,
          value
        });
      }
    }
    return loaded;
  }

  async function ensureFeatures(features) {
    return Promise.all(features.map(feature => ensureFeature(feature)));
  }

  function installLazyGlobals(features = Object.keys(registry).filter(
    feature => registry[feature].status === 'implemented'
  )) {
    return ensureFeatures(features);
  }

  function featureStatus(feature) {
    const entry = registry[feature];
    return {
      feature,
      status: !entry || entry.status === 'out-of-scope' ? 'out-of-scope' : entry.status,
      domain: entry && entry.domain
    };
  }

  return {
    registry,
    loadFeature,
    ensureFeature,
    ensureFeatures,
    installLazyGlobals,
    featureStatus,
    global: target
  };
}

export default {
  createFeatureRuntime,
  registry,
  FeatureResolutionError,
  NotImplementedError,
  OutOfScopeError
};
