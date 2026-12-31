// CrossJS unified ESM root — polyfill modules + native-first web adapters.
// Graph intentionally avoids CommonJS imports.
import { registry } from './src/util/runtime/feature-registry.mjs';
import arrayAt from './src/es/array-at.mjs';
import objectHasOwn from './src/es/object-has-own.mjs';
import stringReplaceAll from './src/es/string-replace-all.mjs';
import promiseWithResolvers from './src/es/promise-with-resolvers.mjs';
import arrayToReversed from './src/es/array-to-reversed.mjs';
import arrayToSorted from './src/es/array-to-sorted.mjs';
import arrayToSpliced from './src/es/array-to-spliced.mjs';
import arrayWith from './src/es/array-with.mjs';
import objectGroupBy from './src/es/object-group-by.mjs';
import mapGroupBy from './src/es/map-group-by.mjs';
import promiseTry from './src/es/promise-try.mjs';
import arrayClassic from './src/es/array-classic.mjs';
import objectClassic from './src/es/object-classic.mjs';
import numberMath from './src/es/number-math.mjs';
import stringClassic from './src/es/string-classic.mjs';
import functionBind from './src/es/function-bind.mjs';
import coreJS from './src/es/core-js.mjs';
export { coreJS };
import BufferCompat from './src/node/buffer.mjs';
import EventEmitter from './src/node/events.mjs';
import Streams from './src/node/stream-browser.mjs';
import path from './src/node/path-browser.mjs';
import timers from './src/node/timers.mjs';
import processCompat from './src/node/process.mjs';
import util from './src/node/util.mjs';
import os from './src/node/os-browser.mjs';
import stringDecoder from './src/node/string-decoder.mjs';
import webStreams from './src/web/polyfills/streams.mjs';
import abortController from './src/web/polyfills/abort-controller.mjs';
import textEncoding from './src/web/polyfills/text-encoding.mjs';
import fetchCompat from './src/web/polyfills/fetch.mjs';
import url from './src/web/polyfills/url.mjs';
import blob from './src/web/polyfills/blob.mjs';
import formData from './src/web/polyfills/form-data.mjs';
import * as web from './src/web/index.mjs';

export const version = '1.0.0-rc.21';

export const Buffer = BufferCompat;
export const { Readable, Writable, Duplex, Transform, PassThrough, Stream } = Streams;
export const { TextEncoder, TextDecoder } = textEncoding;
export const { AbortController, AbortSignal } = abortController;
export const { URL, URLSearchParams } = url;
export const { ReadableStream, WritableStream, TransformStream } = webStreams;
export const { fetch, Headers, Request, Response } = fetchCompat;
export const { Blob, File } = blob;
export const { FormData } = formData;
export { EventEmitter };

/** @type {typeof web} */
export { web };

// First-class web surface (native-first adapters)
export const installAll = web.installAll;
export const featureReport = web.featureReport;
export const ensurePlatform = web.ensurePlatform;
export const platformMatrix = web.platformMatrix;
export const resolveHttpFetch = web.resolveHttpFetch;
export const resolveWebSocket = web.resolveWebSocket;
export const resolveWebGpu = web.resolveWebGpu;
export const resolveWasmEngine = web.resolveWasmEngine;
export const createWasiContext = web.createWasiContext;
export const runWasiModule = web.runWasiModule;

/** Modular pure-JS + web installers (core-js style ids). */
export const polyfills = {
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
  'node.buffer': { Buffer: BufferCompat, install: (g) => { if (!g.Buffer) g.Buffer = BufferCompat; } },
  'node.events': { EventEmitter, install: (g) => { if (!g.EventEmitter) g.EventEmitter = EventEmitter; } },
  'node.stream': {
    ...Streams,
    install: (g) => {
      for (const [k, v] of Object.entries(Streams)) if (!g[k]) g[k] = v;
    }
  },
  'node.path': { path, install: (g) => { if (!g.path) g.path = path; } },
  'node.timers': {
    ...timers,
    install: (g) => {
      if (!g.setImmediate) g.setImmediate = timers.setImmediate;
      if (!g.clearImmediate) g.clearImmediate = timers.clearImmediate;
    }
  },
  'node.process': { process: processCompat, install: (g) => { if (!g.process) g.process = processCompat; } },
  'node.util': util,
  'node.os': os,
  'node.string-decoder': stringDecoder,
  'web.streams': webStreams,
  'web.abort-controller': abortController,
  'web.text-encoding': textEncoding,
  'web.fetch': fetchCompat,
  'web.url': url,
  'web.blob': blob,
  'web.form-data': formData,
  // Deep web integration
  'web.all': {
    detect: () => true,
    install: (g, options = {}) => web.installAll(g, options)
  },
  'web.core': {
    detect: () => true,
    install: (g, options = {}) =>
      web.installAll(g, { skipDom: true, skipObservers: true, skipHeavy: true, ...options })
  },
  'web.dom': {
    detect: () => true,
    install: (g) => {
      if (typeof web.installDomMin === 'function') web.installDomMin(g);
    }
  }
};

export const featureInstallers = polyfills;

// Feature groups are descriptive aliases over the canonical registry. The
// global core-js bundle remains separately selectable because it is not
// realm-aware; ordinary groups contain only native-preserving installers.
const rootFeatureNames = Object.keys(registry).filter((key) => registry[key].root);
if (rootFeatureNames.length !== Object.keys(polyfills).length ||
    rootFeatureNames.some((key) => !Object.prototype.hasOwnProperty.call(polyfills, key))) {
  throw new Error('CrossJS ESM polyfill exports do not match the canonical feature registry');
}
export const featureGroups = {
  es: rootFeatureNames.filter((key) => registry[key].domain === 'es' && key !== 'es.core-js').sort(),
  node: rootFeatureNames.filter((key) => registry[key].domain === 'node').sort(),
  web: rootFeatureNames.filter((key) => registry[key].domain === 'web' && !['web.all', 'web.core', 'web.dom'].includes(key)).sort()
};
featureGroups.all = [...featureGroups.es, ...featureGroups.node, ...featureGroups.web].sort();

function resolveFeatures(options, fallback) {
  const selected = Array.isArray(options.features) ? [...options.features] : [];
  if (options.groups !== undefined) {
    const groups = Array.isArray(options.groups) ? options.groups : [options.groups];
    for (const name of groups) {
      if (!Object.prototype.hasOwnProperty.call(featureGroups, name)) {
        throw new Error(`Unknown CrossJS feature group: ${name}`);
      }
      selected.push(...featureGroups[name]);
    }
  }
  const names = Array.isArray(options.features) || options.groups !== undefined ? selected : [...fallback];
  return [...new Set(names)];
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

function valueAtPath(root, path) {
  return path.split('.').reduce((value, key) => value == null ? undefined : value[key], root);
}
function nativeGlobal(name, g) {
  return name === 'path' || name === 'process' ? !!g[name] : typeof g[name] === 'function';
}
function nativeAvailable(entry, g) {
  if (entry.native) {
    const paths = Array.isArray(entry.native) ? entry.native : [entry.native];
    return paths.every((path) => {
      const value = valueAtPath(g, path);
      return path === '__core-js_shared__' ? !!value : typeof value === 'function';
    });
  }
  return !!(entry.globals && entry.globals.length) && entry.globals.every((name) => nativeGlobal(name, g));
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
  if (entry.domain === 'node') return !!(entry.globals && entry.globals.length) && entry.globals.every((key) => nativeGlobal(key, g));
  return nativeAvailable(entry, g);
}

/**
 * Detect registered native capabilities against a supplied realm.
 * A true result indicates API presence only; it does not assert behavioral conformance.
 * @param {object} [g] Realm-like object to inspect.
 */
export function detect(g = typeof globalThis !== 'undefined' ? globalThis : {}) {
  const result = {};
  for (const name of rootFeatureNames) result[name] = detectFeature(name, registry[name], g);
  result['web.headers'] = typeof g.Headers === 'function';
  result['web.broadcastChannel'] = typeof g.BroadcastChannel === 'function';
  return result;
}

/**
 * Combined capabilities: classic polyfill detect + web featureReport.
 */
export function capabilities(g = typeof globalThis !== 'undefined' ? globalThis : {}) {
  let platform = null;
  try {
    platform = typeof web.featureReport === 'function' ? web.featureReport(g) : null;
  } catch {
    platform = null;
  }
  const node = isNodeRuntime(g);
  return {
    version,
    environment: node ? 'node' : (g.document ? 'browser' : 'unknown'),
    features: detect(g),
    native: {
      fetch: typeof g.fetch === 'function',
      streams: typeof g.ReadableStream === 'function',
      crypto: !!g.crypto?.subtle,
      webAssembly: typeof g.WebAssembly === 'object',
      filesystem: node
    },
    web: platform
  };
}

/**
 * Unified install.
 *
 * @param {object} [options]
 * @param {string[]} [options.features] feature ids (default: all pure polyfills; exclude web.* unless listed)
 * @param {'polyfill'|'native-first'|'both'|'web'} [options.mode]
 *   - polyfill: only src/* pure installers (default feature set excludes web.*)
 *   - native-first / web: only web.installAll
 *   - both: pure polyfills first, then web.all
 * @param {object} [options.global]
 * @param {object} [options.web] options forwarded to installAll
 */
export function install(options = {}) {
  const g = options.global || (typeof globalThis !== 'undefined' ? globalThis : {});
  const mode = options.mode || (options.features ? 'polyfill' : 'polyfill');
  const installed = [];

  const runFeatures = (names) => {
    for (const name of names) {
      const entry = registry[name];
      if (!entry || !entry.root) throw new Error(`Unknown CrossJS feature: ${name}`);
      if (nativeReady(name, entry, g)) { installed.push(name); continue; }
      const feature = polyfills[name];
      if (!feature) throw new Error(`Unknown CrossJS feature: ${name}`);
      if (typeof feature.installAsync === 'function') {
        throw new Error(`Feature ${name} requires installAsync()`);
      }
      if (typeof feature.install === 'function') {
        feature.install(g, options.web || options);
        installed.push(name);
      }
    }
  };

  if (mode === 'native-first' || mode === 'web') {
    web.installAll(g, options.web || {});
    installed.push('web.all');
  } else if (mode === 'both') {
    const pure = Object.keys(polyfills).filter((k) => !k.startsWith('web.') && k !== 'es.core-js');
    runFeatures(resolveFeatures(options, pure));
    web.installAll(g, options.web || {});
    if (!installed.includes('web.all')) installed.push('web.all');
  } else {
    // polyfill mode
    const defaultFeatures = Object.keys(polyfills).filter((k) => !k.startsWith('web.') && k !== 'es.core-js');
    runFeatures(resolveFeatures(options, defaultFeatures));
  }

  return { global: g, installed, mode };
}

/**
 * Install selected features while awaiting asynchronous installers such as core-js.
 * @param {object} [options]
 * @param {string[]} [options.features] Feature ids to install.
 * @param {object} [options.global] Target realm for realm-aware CrossJS installers.
 * @returns {Promise<{global:object,installed:string[]}>}
 */
export async function installAsync(options = {}) {
  const g = options.global || (typeof globalThis !== 'undefined' ? globalThis : {});
  const names = resolveFeatures(options, Object.keys(polyfills).filter((k) => !k.startsWith('web.') && k !== 'es.core-js'));
  const installed = [];
  for (const name of names) {
    const entry = registry[name];
    if (!entry || !entry.root) throw new Error(`Unknown CrossJS feature: ${name}`);
    if (nativeReady(name, entry, g)) { installed.push(name); continue; }
    const feature = polyfills[name];
    if (!feature) throw new Error(`Unknown CrossJS feature: ${name}`);
    if (typeof feature.installAsync === 'function') await feature.installAsync(g, options.web || options);
    else if (typeof feature.install === 'function') await feature.install(g, options.web || options);
    else continue;
    installed.push(name);
  }
  return { global: g, installed };
}

export function installGroup(group, options = {}) {
  return install({ ...options, groups: [group] });
}

export function uninstall() {
  return { removed: [] };
}

export default {
  version,
  install,
  installAsync,
  uninstall,
  detect,
  capabilities,
  polyfills,
  featureInstallers: polyfills,
  featureGroups,
  installGroup,
  coreJS,
  web,
  installAll,
  featureReport,
  ensurePlatform,
  platformMatrix,
  resolveHttpFetch,
  resolveWebSocket,
  resolveWebGpu,
  resolveWasmEngine,
  Buffer,
  EventEmitter,
  ...Streams,
  URL,
  URLSearchParams,
  ReadableStream,
  WritableStream,
  TransformStream,
  fetch,
  Headers,
  Request,
  Response,
  Blob,
  File,
  FormData
};
