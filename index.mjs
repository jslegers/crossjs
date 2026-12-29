// CrossJS unified ESM root — polyfill modules + native-first web adapters.
// Graph intentionally avoids CommonJS imports.
import arrayAt from './modules/es/array-at.mjs';
import objectHasOwn from './modules/es/object-has-own.mjs';
import stringReplaceAll from './modules/es/string-replace-all.mjs';
import promiseWithResolvers from './modules/es/promise-with-resolvers.mjs';
import arrayToReversed from './modules/es/array-to-reversed.mjs';
import arrayToSorted from './modules/es/array-to-sorted.mjs';
import arrayToSpliced from './modules/es/array-to-spliced.mjs';
import arrayWith from './modules/es/array-with.mjs';
import objectGroupBy from './modules/es/object-group-by.mjs';
import mapGroupBy from './modules/es/map-group-by.mjs';
import promiseTry from './modules/es/promise-try.mjs';
import BufferCompat from './modules/node/buffer.mjs';
import EventEmitter from './modules/node/events.mjs';
import Streams from './modules/node/stream.mjs';
import path from './modules/node/path.mjs';
import timers from './modules/node/timers.mjs';
import processCompat from './modules/node/process.mjs';
import util from './modules/node/util.mjs';
import os from './modules/node/os.mjs';
import stringDecoder from './modules/node/string-decoder.mjs';
import webStreams from './modules/web/streams.mjs';
import abortController from './modules/web/abort-controller.mjs';
import textEncoding from './modules/web/text-encoding.mjs';
import fetchCompat from './modules/web/fetch.mjs';
import url from './modules/web/url.mjs';
import blob from './modules/web/blob.mjs';
import formData from './modules/web/form-data.mjs';
import * as web from './modules/web/index.mjs';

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

/**
 * Detect presence of key host APIs.
 */
export function detect(g = typeof globalThis !== 'undefined' ? globalThis : {}) {
  const result = {
    'web.headers': typeof g.Headers === 'function',
    'web.broadcastChannel': typeof g.BroadcastChannel === 'function'
  };
  for (const [name, feature] of Object.entries(polyfills)) {
    if (!name.startsWith('web.')) result[name] = typeof feature.detect === 'function' && !!feature.detect(g);
  }
  // Preserved from earlier releases: these ids report the host global.
  result['node.buffer'] = typeof g.Buffer === 'function';
  result['node.events'] = typeof g.EventEmitter === 'function';
  result['node.stream'] = typeof g.Readable === 'function';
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
  return {
    version,
    environment:
      typeof process !== 'undefined' && process.versions?.node
        ? 'node'
        : typeof document !== 'undefined'
          ? 'browser'
          : 'unknown',
    features: detect(g),
    native: {
      fetch: typeof g.fetch === 'function',
      streams: typeof g.ReadableStream === 'function',
      crypto: !!g.crypto?.subtle,
      webAssembly: typeof g.WebAssembly === 'object'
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
 *   - polyfill: only modules/* pure installers (default feature set excludes web.*)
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
      const feature = polyfills[name];
      if (!feature) throw new Error(`Unknown CrossJS feature: ${name}`);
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
    const pure = Object.keys(polyfills).filter((k) => !k.startsWith('web.'));
    runFeatures(options.features || pure);
    web.installAll(g, options.web || {});
    if (!installed.includes('web.all')) installed.push('web.all');
  } else {
    // polyfill mode
    const defaultFeatures = Object.keys(polyfills).filter((k) => !k.startsWith('web.'));
    runFeatures(options.features || defaultFeatures);
  }

  return { global: g, installed, mode };
}

export function uninstall() {
  return { removed: [] };
}

export default {
  version,
  install,
  uninstall,
  detect,
  capabilities,
  polyfills,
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
