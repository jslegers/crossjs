import test from "node:test";
import assert from "node:assert/strict";
import { ReadableStream, TransformStream } from "node:stream/web";

import {
  createURL,
  createURLSearchParams,
  getURLPattern,
  createURLPattern,
  urlSupport
} from "../../src/web/url.js";
import {
  getReadableStream,
  getWritableStream,
  getTransformStream,
  createIdentityTransform,
  readStreamToUint8Array,
  readableStreamFrom,
  concatReadableStreams,
  streamsSupport,
  ensureStreams
} from "../../src/web/streams.js";
import { httpSupport, resolveHttpFetch, ensureHttp } from "../../src/web/fetch-http.js";
import {
  webSocketSupport,
  resolveWebSocket,
  getWebSocket,
  installWebSocket
} from "../../src/web/websocket.js";
import { cached, clearResolverCache } from "../../src/web/resolver-cache.js";
import {
  webGpuSupport,
  resolveWebGpu,
  requestWebGpuDevice,
  installWebGpu
} from "../../src/web/webgpu.js";
import { wasmtimeSupport, runWasiModule, tryLoadWasmtime } from "../../src/web/wasmtime-bridge.js";
import { tryLoadDawn, installDawnGpu } from "../../src/web/webgpu.js";
import { ensurePlatform, resolveWasmEngine } from "../../src/web/platform.js";
import { instantiateStreaming, wasmSupport, getWebAssembly } from "../../src/web/wasm.js";

test("URL helpers cover native constructors, missing APIs and fallback patterns", () => {
  const target = { URL, URLSearchParams };
  assert.equal(createURL("/child", "https://example.test/base", target).href, "https://example.test/child");
  assert.equal(createURL("https://example.test/a", undefined, target).pathname, "/a");
  assert.throws(() => createURL("/", undefined, {}), /URL constructor is unavailable/);
  assert.deepEqual([...createURLSearchParams("a=1&b=2", target)], [["a", "1"], ["b", "2"]]);
  assert.throws(() => createURLSearchParams("", {}), /URLSearchParams is unavailable/);
  assert.equal(typeof getURLPattern({}), "function");
  const nativePattern = class { constructor(init) { this.init = init; } };
  assert.equal(getURLPattern({ URLPattern: nativePattern }), nativePattern);
  const fallback = createURLPattern({ pathname: "/docs/:rest*" }, {});
  assert.equal(fallback.test("https://example.test/docs"), true);
  assert.equal(fallback.test("https://example.test/docs/api"), true);
  assert.equal(fallback.test("https://example.test/other"), false);
  assert.equal(
    fallback.exec("https://example.test/docs/api").pathname.groups.rest,
    "api"
  );
  assert.equal(fallback.exec("https://example.test/other"), null);
  assert.equal(
    createURLPattern({ pathname: "*" }, {}).test("https://example.test/anything"),
    true
  );
  assert.deepEqual(urlSupport(target), { URL: true, URLSearchParams: true, URLPattern: true });
});

test("Streams helpers validate capabilities and collect mixed byte chunks", async () => {
  const target = { ReadableStream, WritableStream: class {}, TransformStream };
  assert.equal(getReadableStream(target), ReadableStream);
  assert.equal(typeof getWritableStream(target), "function");
  assert.equal(getTransformStream(target), TransformStream);
  assert.throws(() => getReadableStream({}), /ReadableStream is unavailable/);
  assert.throws(() => getWritableStream({}), /WritableStream is unavailable/);
  assert.throws(() => getTransformStream({}), /TransformStream is unavailable/);
  assert.throws(() => ensureStreams({}), /Complete Web Streams are not available/);
  assert.equal(ensureStreams(target).readable, true);
  const support = streamsSupport(target);
  assert.equal(support.readable, true);
  assert.equal(support.writable, true);
  assert.equal(support.transform, true);

  const transform = createIdentityTransform(target);
  const writer = transform.writable.getWriter();
  const reader = transform.readable.getReader();
  const read = reader.read();
  await writer.write("pass-through");
  assert.deepEqual(await read, { value: "pass-through", done: false });
  await writer.close();
  assert.equal((await reader.read()).done, true);

  const bytes = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array([1, 2]));
      controller.enqueue(new Uint8Array([3]).buffer);
      controller.enqueue(new Uint8Array(0));
      controller.close();
    }
  });
  assert.deepEqual([...await readStreamToUint8Array(bytes)], [1, 2, 3]);
  await assert.rejects(() => readStreamToUint8Array(null), /ReadableStream required/);
  await assert.rejects(() => readStreamToUint8Array({}), /ReadableStream required/);
});

test("readableStreamFrom supports sync and async iterables and cancellation", async () => {
  const syncReader = readableStreamFrom([1, 2, 3]).getReader();
  assert.deepEqual(await syncReader.read(), { value: 1, done: false });
  assert.deepEqual(await syncReader.read(), { value: 2, done: false });
  assert.deepEqual(await syncReader.read(), { value: 3, done: false });
  assert.equal((await syncReader.read()).done, true);

  const asyncReader = readableStreamFrom((async function* () {
    yield "a";
    yield "b";
  })()).getReader();
  assert.deepEqual(await asyncReader.read(), { value: "a", done: false });
  assert.deepEqual(await asyncReader.read(), { value: "b", done: false });
  assert.equal((await asyncReader.read()).done, true);
  assert.throws(() => readableStreamFrom({}, { ReadableStream }), /iterable must implement/);

  let returned = false;
  const iterable = {
    [Symbol.iterator]() {
      return {
        next() { return { value: 1, done: false }; },
        return() { returned = true; return { done: true }; }
      };
    }
  };
  const cancelReader = readableStreamFrom(iterable).getReader();
  await cancelReader.read();
  await cancelReader.cancel("stop");
  assert.equal(returned, true);
});

test("concatReadableStreams handles empty, ordered and cancelled streams", async () => {
  const emptyReader = concatReadableStreams().getReader();
  assert.equal((await emptyReader.read()).done, true);
  const first = new ReadableStream({ start(c) { c.enqueue("a"); c.close(); } });
  const second = new ReadableStream({ start(c) { c.enqueue("b"); c.close(); } });
  const reader = concatReadableStreams(first, second).getReader();
  assert.deepEqual(await reader.read(), { value: "a", done: false });
  assert.deepEqual(await reader.read(), { value: "b", done: false });
  assert.equal((await reader.read()).done, true);

  let cancelled = false;
  const pending = new ReadableStream({
    pull() {},
    cancel() { cancelled = true; }
  });
  const cancelCombined = concatReadableStreams(pending).getReader();
  await cancelCombined.cancel("stop");
  assert.equal(cancelled, true);
});

test("resolver cache memoizes values, shares promises and retries rejected factories", async () => {
  const target = {};
  let calls = 0;
  assert.equal(cached(target, "sync", () => ++calls), 1);
  assert.equal(cached(target, "sync", () => ++calls), 1);
  assert.equal(calls, 1);

  let asyncCalls = 0;
  const factory = () => {
    asyncCalls++;
    return Promise.resolve({ ready: true });
  };
  const a = cached(target, "async", factory);
  const b = cached(target, "async", factory);
  assert.equal(a, b);
  assert.deepEqual(await a, { ready: true });
  await Promise.resolve();
  assert.deepEqual(cached(target, "async", factory), { ready: true });
  assert.equal(asyncCalls, 1);

  let failures = 0;
  await assert.rejects(cached(target, "retry", () => {
    failures++;
    return Promise.reject(new Error("transient"));
  }), /transient/);
  await Promise.resolve();
  assert.equal(await cached(target, "retry", () => {
    failures++;
    return Promise.resolve("recovered");
  }), "recovered");
  assert.equal(failures, 2);
  clearResolverCache(target);
  assert.equal(cached(target, "sync", () => "fresh"), "fresh");
});

test("HTTP resolver prefers and caches native fetch; ensureHttp installs Headers", async () => {
  const nativeFetch = async function (input) { return { input, receiver: this }; };
  const target = {
    fetch: nativeFetch,
    Request: class Request {},
    Response: class Response {}
  };
  clearResolverCache(target);
  assert.deepEqual(httpSupport(target), {
    fetch: true, Request: true, Response: true, Headers: false, WebSocket: false, externalUndiciFallback: false
  });
  const resolved = await resolveHttpFetch(target);
  assert.equal(resolved.source, "native");
  assert.equal(resolved.fetch("resource").then ? true : false, true);
  const response = await resolved.fetch("resource");
  assert.equal(response.input, "resource");
  assert.equal(response.receiver, target);
  assert.equal(await resolveHttpFetch(target), resolved);

  const isolated = { fetch: nativeFetch };
  clearResolverCache(isolated);
  const installed = await ensureHttp(isolated);
  assert.equal(installed.source, "native");
  assert.equal(typeof isolated.Headers, "function");
  assert.equal(new isolated.Headers({ "x-test": "yes" }).get("x-test"), "yes");
});

test("WebSocket resolver and installer expose native and missing states", async () => {
  class NativeSocket {}
  const target = { WebSocket: NativeSocket };
  clearResolverCache(target);
  assert.deepEqual(webSocketSupport(target), {
    WebSocket: true, platform: "native", externalUndiciFallback: false
  });
  assert.equal(getWebSocket(target), NativeSocket);
  assert.equal((await resolveWebSocket(target)).source, "native");
  assert.deepEqual(installWebSocket(target), { installed: [] });
  assert.throws(() => getWebSocket({}), /WebSocket global missing/);
  assert.deepEqual(installWebSocket({}), {
    installed: [],
    note: "Use ensurePlatform() or resolveWebSocket(); No external Undici fallback is bundled or loaded."
  });
  assert.deepEqual(webSocketSupport({}), {
    WebSocket: false, platform: "none", externalUndiciFallback: false
  });
});

test("WebGPU probes native adapters, unavailable devices and invalid inputs", async () => {
  const adapter = { requestDevice: async descriptor => ({ descriptor }) };
  const gpu = { requestAdapter: async options => options.reject ? null : adapter };
  const target = { navigator: { gpu } };
  const support = webGpuSupport(target);
  assert.equal(support.navigatorGpu, true);
  assert.equal(support.dawnInternalized, false);
  assert.equal(installWebGpu(target).note, "Native WebGPU present");
  const resolved = await resolveWebGpu(target, { adapterOptions: { powerPreference: "low-power" } });
  assert.equal(resolved.source, "native");
  assert.equal(resolved.adapter, adapter);
  assert.deepEqual(await requestWebGpuDevice(adapter, { label: "test" }), {
    descriptor: { label: "test" }
  });
  await assert.rejects(() => requestWebGpuDevice({}, {}), /Invalid WebGPU adapter/);
  assert.equal((await resolveWebGpu(target, { adapterOptions: { reject: true } })).adapter, null);
  const absent = await resolveWebGpu({}, { tryDawn: false });
  assert.equal(absent.source, null);
  assert.match(absent.error, /WebGPU unavailable/);
  assert.equal(webGpuSupport({}).navigatorGpu, false);
});

test("Wasmtime support reports host WebAssembly without claiming embedded Wasmtime", () => {
  const support = wasmtimeSupport({ WebAssembly });
  assert.equal(support.present, true);
  assert.equal(support.hostWebAssembly, true);
  assert.equal(support.wasmtimeEmbedded, false);
  assert.match(support.wasmtimeReason, /native Rust runtime/);
  assert.equal(wasmtimeSupport({}).hostWebAssembly, false);
});


test("Dawn loading and installation handle packaged and unavailable native bindings", async () => {
  const loaded = await tryLoadDawn();
  const installed = await installDawnGpu({});
  if (loaded.module) {
    assert.equal(loaded.source, "crossjs:web/webgpu/node");
    assert.equal(typeof loaded.module.create, "function");
    assert.equal(installed.installed, true);
    assert.equal(installed.kind, "dawn-node");
    const resolved = await resolveWebGpu({});
    assert.equal(resolved.source, "crossjs:web/webgpu/node");
    assert.ok(resolved.gpu);
    assert.ok(resolved.adapter === null || typeof resolved.adapter.requestDevice === "function");
  } else {
    assert.equal(loaded.module, null);
    assert.equal(loaded.source, null);
    assert.match(loaded.error, /Dawn|binary|optional/i);
    assert.equal(installed.installed, false);
    assert.match(installed.error, /Dawn|WebGPU|binary/i);
    const resolved = await resolveWebGpu({});
    assert.equal(resolved.source, null);
    assert.equal(resolved.adapter, null);
    assert.match(resolved.error, /WebGPU unavailable/);
  }
  assert.equal(webGpuSupport({ GPUAdapter: class {} }).GPU, true);
});

test("Wasmtime bridge runs host WASI modules and reports optional binding absence", async () => {
  const memory = new WebAssembly.Memory({ initial: 1 });
  const target = {
    WebAssembly: {
      async instantiate(bytes, imports) {
        assert.ok(imports.wasi_snapshot_preview1);
        return {
          instance: {
            exports: {
              memory,
              _start() {
                throw Object.assign(new Error("WASI exit"), { exitCode: 9 });
              }
            }
          }
        };
      }
    }
  };
  const result = await runWasiModule(new Uint8Array([0]), { args: ["tool", "arg"], env: { MODE: "test" } }, target);
  assert.equal(result.exitCode, 9);
  assert.equal(result.engine, "host-webassembly+crossjs-wasi");
  assert.equal(result.instance.exports.memory, memory);

  const initialized = await runWasiModule(new Uint8Array([0]), {}, {
    WebAssembly: {
      async instantiate() {
        return { instance: { exports: { _initialize() {} } } };
      }
    }
  });
  assert.equal(initialized.exitCode, 0);
  assert.equal(initialized.stdout, "");
  await assert.rejects(() => runWasiModule(new Uint8Array([0]), {}, {
    WebAssembly: {
      async instantiate() {
        return { instance: { exports: { _start() { throw new Error("module trap"); } } } };
      }
    }
  }), /module trap/);

  const optional = await tryLoadWasmtime();
  assert.equal(optional.module, null);
  assert.equal(optional.source, null);
  assert.match(optional.error, /host WebAssembly/);
});

test("Wasm adapters validate missing hosts and use streaming fallbacks", async () => {
  assert.throws(() => getWebAssembly({}), /WebAssembly unavailable/);
  assert.deepEqual(wasmSupport({}), {
    present: false,
    compile: false,
    instantiate: false,
    instantiateStreaming: false,
    validate: false,
    softwareInterpreter: false
  });

  const fake = {
    async instantiate(bytes, imports) {
      return { bytes, imports, fallback: true };
    }
  };
  const response = new Response(new Uint8Array([1, 2, 3]));
  const fallback = await instantiateStreaming(response, { env: {} }, {
    WebAssembly: fake
  });
  assert.equal(fallback.fallback, true);
  assert.deepEqual([...new Uint8Array(fallback.bytes)], [1, 2, 3]);
  assert.deepEqual(fallback.imports, { env: {} });

  const native = {
    async instantiateStreaming(source, imports) {
      return { source, imports, native: true };
    }
  };
  const nativeResult = await instantiateStreaming(response, { native: true }, {
    WebAssembly: native
  });
  assert.equal(nativeResult.native, true);
  assert.equal(nativeResult.source, response);
});

test("platform bootstrap reports native capabilities and catches missing integrations", async () => {
  const target = {
    fetch: async () => new Response("ok"),
    Request,
    Response,
    Headers,
    WebSocket: class {},
    WebAssembly,
    ReadableStream,
    WritableStream,
    TransformStream,
    navigator: {}
  };
  const report = await ensurePlatform(target, { installPolyfills: false });
  assert.equal(report.http.source, "native");
  assert.equal(report.webSocket.source, "native");
  assert.equal(report.streams.source, "native");
  assert.equal(report.wasm.hostWebAssembly, true);
  assert.equal(report.webGpu.navigatorGpu, false);
  assert.equal(report.dom.fullBrowserDOM, false);
  assert.ok(Array.isArray(report.installed));
  const engine = await resolveWasmEngine({ WebAssembly }, { preferWasmtimeCli: true });
  assert.equal(engine.hostWebAssembly, true);
  assert.equal(engine.engine.includes("host-webassembly"), true);
});
