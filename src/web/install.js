/**
 * @module install
 * Opt-in installers — skip work when native already present (fast path).
 *
 * @example
 * import { installAll, featureReport } from "crossjs/web/core";
 * installAll();
 */
import { createAbortController } from "./abort.js";
import { createEventTarget } from "./events.js";
import { createTextEncoder, createTextDecoder } from "./encoding.js";
import { createHeaders } from "./headers.js";
import { structuredCloneSync } from "./structured-clone.js";
import { getQueueMicrotask } from "./queue-microtask.js";
import { installFormData } from "./formdata.js";
import { installBlob } from "./blob.js";
import { installCanvas } from "./canvas.js";
import { installURLPattern } from "./urlpattern-full.js";
import { installMinimalStreams } from "./streams-min.js";
import { installDomMin, domMinSupport } from "./dom-min.js";
import { installBroadcastChannel } from "./broadcast-channel.js";
import { installLocks } from "./locks.js";
import { installXHR } from "./xhr.js";
import { installEventSource } from "./eventsource.js";
import { installObservers } from "./observers.js";
import { installStorage } from "./storage-persist.js";
import { installPermissions, webRtcSupport } from "./permissions-stub.js";
import { installCustomElements } from "./custom-elements.js";
import { installBase64 } from "./base64.js";
import { installPerformance } from "./performance-api.js";
import { installMessageChannel } from "./message-channel.js";
import { installAnimationFrame } from "./request-animation-frame.js";
import { installDOMParser } from "./dom-parser.js";
import { httpSupport } from "./fetch-http.js";
import { webSocketSupport } from "./websocket.js";
import { wasmtimeSupport } from "./wasmtime-bridge.js";
import { webGpuSupport } from "./webgpu.js";
import { webCryptoSupport } from "./webcrypto.js";
import { runtimeReport } from "./node-adapters.js";
import { urlSupport } from "./url.js";
import { streamsSupport } from "./streams.js";
import { wasmSupport } from "./wasm.js";

/**
 * @param {typeof globalThis} [target]
 * @param {{ skipDom?: boolean, skipObservers?: boolean, skipHeavy?: boolean }} [options]
 *   skipHeavy: skip FormData/Blob/URLPattern/streams/XHR/EventSource installers
 */
export function installAll(target = globalThis, options = {}) {
  const installed = [];
  const add = (r) => {
    if (r?.installed?.length) installed.push(...r.installed);
  };

  // Batch absence checks — single property walk
  const has = {
    AbortController: typeof target.AbortController === "function",
    EventTarget: typeof target.EventTarget === "function",
    TextEncoder: typeof target.TextEncoder === "function",
    TextDecoder: typeof target.TextDecoder === "function",
    Headers: typeof target.Headers === "function",
    structuredClone: typeof target.structuredClone === "function",
    queueMicrotask: typeof target.queueMicrotask === "function"
  };

  if (!has.AbortController) {
    target.AbortController = function AbortController() {
      return createAbortController();
    };
    installed.push("AbortController");
  }
  if (!has.EventTarget) {
    target.EventTarget = function EventTarget() {
      return createEventTarget();
    };
    installed.push("EventTarget");
  }
  if (!has.TextEncoder) {
    target.TextEncoder = function TextEncoder() {
      return createTextEncoder();
    };
    installed.push("TextEncoder");
  }
  if (!has.TextDecoder) {
    target.TextDecoder = function TextDecoder() {
      return createTextDecoder();
    };
    installed.push("TextDecoder");
  }
  if (!has.Headers) {
    target.Headers = function Headers(init) {
      return createHeaders(init);
    };
    installed.push("Headers");
  }
  if (!has.structuredClone) {
    target.structuredClone = structuredCloneSync;
    installed.push("structuredClone");
  }
  if (!has.queueMicrotask) {
    target.queueMicrotask = getQueueMicrotask();
    installed.push("queueMicrotask");
  }

  if (!options.skipHeavy) {
    add(installFormData(target));
    add(installBlob(target));
    add(installCanvas(target));
    add(installURLPattern(target));
    add(installMinimalStreams(target));
    add(installXHR(target));
    add(installEventSource(target));
  }
  if (!options.skipDom) add(installDomMin(target));
  add(installBroadcastChannel(target));
  add(installLocks(target));
  if (!options.skipObservers) add(installObservers(target));
  add(installStorage(target));
  add(installPermissions(target));
  add(installCustomElements(target));
  add(installBase64(target));
  add(installPerformance(target));
  add(installMessageChannel(target));
  add(installAnimationFrame(target));
  if (!options.skipDom) add(installDOMParser(target));

  return { installed };
}

/** Cached featureReport per target (invalidated only on process restart). */
const _reportCache = new WeakMap();

/**
 * Capability snapshot — avoids loading undici. Cached per target.
 * @param {typeof globalThis} [target]
 * @param {{ fresh?: boolean }} [opts]
 */
export function featureReport(target = globalThis, opts = {}) {
  if (!opts.fresh && _reportCache.has(target)) return _reportCache.get(target);
  const report = {
    runtime: runtimeReport(target),
    abort: {
      AbortController: typeof target.AbortController === "function",
      AbortSignal: typeof target.AbortSignal === "function"
    },
    fetch: typeof target.fetch === "function",
    streams: {
      ...streamsSupport(target),
      readable: typeof target.ReadableStream === "function"
    },
    url: urlSupport(target),
    wasm: wasmSupport(target),
    webCrypto: webCryptoSupport(target),
    http: httpSupport(target),
    webSocket: webSocketSupport(target),
    wasmtime: wasmtimeSupport(target),
    webGpu: webGpuSupport(target),
    domMin: domMinSupport(target),
    webRtc: webRtcSupport(target),
    broadcastChannel: typeof target.BroadcastChannel === "function",
    locks: !!target.navigator?.locks,
    xhr: typeof target.XMLHttpRequest === "function",
    eventSource: typeof target.EventSource === "function"
  };
  _reportCache.set(target, report);
  return report;
}
