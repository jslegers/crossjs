import test from "node:test";
import assert from "node:assert/strict";
import {
  // baseline
  createMemoryStorage,
  createStorageAdapter,
  matches,
  closest,
  requestToPromise,
  transactionToPromise,
  createCacheAdapter,
  // v1.1
  resolveFetch,
  streamsSupport,
  createIdentityTransform,
  webCryptoSupport,
  createWebCryptoAdapter,
  urlSupport,
  createURL,
  createURLPattern,
  wasmSupport,
  compileWasm,
  isNode,
  runtimeReport
} from "../../modules/web/src/browser-apis.js";

test("memory storage follows Web Storage string semantics", async () => {
  const raw = createMemoryStorage();
  const store = createStorageAdapter(raw);
  await store.set("n", 42);
  assert.equal(await store.get("n"), "42");
  assert.deepEqual(await store.keys(), ["n"]);
  await store.remove("n");
  assert.equal(await store.get("n"), null);
});

test("selector helpers use standard matching and ancestor traversal", () => {
  const parent = { nodeType: 1, matches: s => s === ".parent", parentElement: null };
  const child = { nodeType: 1, matches: s => s === ".child", parentElement: parent };
  assert.equal(matches(child, ".child"), true);
  assert.equal(closest(child, ".parent"), parent);
  assert.equal(closest(child, ".missing"), null);
});

test("requestToPromise resolves successful IDB-style requests", async () => {
  const request = {};
  const promise = requestToPromise(request);
  request.result = "ok";
  request.onsuccess();
  assert.equal(await promise, "ok");
});

test("transactionToPromise resolves on completion", async () => {
  const tx = {};
  const promise = transactionToPromise(tx);
  tx.oncomplete();
  await promise;
});

test("cache adapter delegates supported methods", async () => {
  const cache = {
    match: async key => key,
    put: async () => true,
    delete: async () => true,
    keys: async () => ["a"]
  };
  const adapter = createCacheAdapter(cache);
  assert.equal(await adapter.match("x"), "x");
  assert.deepEqual(await adapter.keys(), ["a"]);
});

test("resolveFetch reports support and returns a callable", () => {
  const adapter = resolveFetch();
  assert.equal(typeof adapter.fetch, "function");
  // In Node 18+ fetch is present
  if (typeof globalThis.fetch === "function") {
    assert.equal(adapter.isSupported, true);
  }
});

test("streamsSupport reflects platform capabilities", () => {
  const s = streamsSupport();
  assert.equal(typeof s.readable, "boolean");
  assert.equal(typeof s.writable, "boolean");
  assert.equal(typeof s.transform, "boolean");
});

test("createIdentityTransform produces a working TransformStream when available", async () => {
  if (typeof TransformStream !== "function") {
    return; // skip on environments without streams
  }
  const { readable, writable } = createIdentityTransform();
  const writer = writable.getWriter();
  const reader = readable.getReader();
  const readPromise = reader.read();
  await writer.write(new Uint8Array([1, 2, 3]));
  await writer.close();
  const { value, done } = await readPromise;
  assert.equal(done, false);
  assert.deepEqual(Array.from(value), [1, 2, 3]);
});

test("webCryptoSupport and adapter", () => {
  const support = webCryptoSupport();
  assert.equal(typeof support.random, "boolean");
  assert.equal(typeof support.subtle, "boolean");
  if (support.subtle) {
    const adapter = createWebCryptoAdapter();
    assert.equal(adapter.isSupported, true);
    assert.equal(typeof adapter.getRandomValues, "function");
    assert.ok(adapter.subtle);
  }
});

test("url helpers construct URL and pattern", () => {
  const support = urlSupport();
  assert.equal(support.URL, true);
  const u = createURL("https://example.com/path?q=1");
  assert.equal(u.hostname, "example.com");
  assert.equal(u.searchParams.get("q"), "1");
  const pattern = createURLPattern({ pathname: "/path" });
  assert.equal(typeof pattern.test, "function");
  assert.ok(pattern.test({ pathname: "/path" }) || pattern.test("/path"));
});

test("wasmSupport reports platform Wasm presence", () => {
  const s = wasmSupport();
  assert.equal(typeof s.present, "boolean");
  assert.equal(typeof s.instantiate, "boolean");
  // Node and modern browsers have Wasm
  if (typeof WebAssembly !== "undefined") {
    assert.equal(s.present, true);
  }
});

test("runtimeReport and isNode", () => {
  const report = runtimeReport();
  assert.equal(typeof report.isNode, "boolean");
  assert.equal(report.isNode, isNode());
  assert.equal(typeof report.hasFetch, "boolean");
  assert.equal(typeof report.hasWasm, "boolean");
});

test("readableStreamFrom yields iterable values", async () => {
  const { readableStreamFrom, readStreamToUint8Array } = await import(
    "../../modules/web/src/browser-apis.js"
  );
  if (typeof ReadableStream !== "function") return;
  const rs = readableStreamFrom([new Uint8Array([1]), new Uint8Array([2, 3])]);
  const buf = await readStreamToUint8Array(rs);
  assert.deepEqual(Array.from(buf), [1, 2, 3]);
});

test("concatReadableStreams concatenates in order", async () => {
  const { readableStreamFrom, concatReadableStreams, readStreamToUint8Array } =
    await import("../../modules/web/src/browser-apis.js");
  if (typeof ReadableStream !== "function") return;
  const a = readableStreamFrom([new Uint8Array([10])]);
  const b = readableStreamFrom([new Uint8Array([20])]);
  const buf = await readStreamToUint8Array(concatReadableStreams(a, b));
  assert.deepEqual(Array.from(buf), [10, 20]);
});

test("ensureStreams succeeds on modern Node", async () => {
  const { ensureStreams } = await import("../../modules/web/src/browser-apis.js");
  const s = ensureStreams();
  assert.equal(s.readable, true);
});

test("createWasiContext exposes exports and memory hook", async () => {
  const { createWasiContext, wasmSupport } = await import(
    "../../modules/web/src/browser-apis.js"
  );
  const ctx = createWasiContext({ args: ["prog"], env: { FOO: "bar" } });
  assert.equal(typeof ctx.exports.args_get, "function");
  assert.equal(typeof ctx.setMemory, "function");
  assert.equal(wasmSupport().softwareInterpreter, false);
});


test("createAbortController aborts and notifies", async () => {
  const { createAbortController } = await import("../../modules/web/src/browser-apis.js");
  const c = createAbortController();
  assert.equal(c.signal.aborted, false);
  let fired = false;
  c.signal.addEventListener("abort", () => {
    fired = true;
  });
  c.abort();
  assert.equal(c.signal.aborted, true);
  assert.equal(fired, true);
});

test("createHeaders stores and retrieves values", async () => {
  const { createHeaders } = await import("../../modules/web/src/browser-apis.js");
  const h = createHeaders({ "Content-Type": "text/plain" });
  assert.equal(h.get("content-type"), "text/plain");
  h.append("X-A", "1");
  h.append("X-A", "2");
  assert.equal(h.get("x-a"), "1, 2");
});

test("createTextEncoder encodes UTF-8", async () => {
  const { createTextEncoder, createTextDecoder } = await import(
    "../../modules/web/src/browser-apis.js"
  );
  const enc = createTextEncoder();
  const bytes = enc.encode("hi");
  assert.deepEqual(Array.from(bytes), [104, 105]);
  const dec = createTextDecoder();
  assert.equal(dec.decode(bytes), "hi");
});

test("createEventTarget dispatches events", async () => {
  const { createEventTarget, createEvent } = await import(
    "../../modules/web/src/browser-apis.js"
  );
  const t = createEventTarget();
  let got = null;
  t.addEventListener("ping", (e) => {
    got = e.type;
  });
  t.dispatchEvent(createEvent("ping"));
  assert.equal(got, "ping");
});

test("structuredCloneSync clones plain objects", async () => {
  const { structuredCloneSync } = await import("../../modules/web/src/browser-apis.js");
  const o = { a: 1, b: [2, 3] };
  const c = structuredCloneSync(o);
  assert.deepEqual(c, o);
  assert.notEqual(c, o);
});

test("getQueueMicrotask schedules", async () => {
  const { getQueueMicrotask } = await import("../../modules/web/src/browser-apis.js");
  const q = getQueueMicrotask();
  let ran = false;
  await new Promise((resolve) => {
    q(() => {
      ran = true;
      resolve();
    });
  });
  assert.equal(ran, true);
});

test("installAll reports installed list without throwing", async () => {
  const { installAll, featureReport } = await import("../../modules/web/src/browser-apis.js");
  const target = Object.create(globalThis);
  // fresh object won't have constructors; but install checks typeof on target
  const result = installAll(globalThis);
  assert.ok(Array.isArray(result.installed));
  const report = featureReport();
  assert.equal(typeof report.streams.readable, "boolean");
  assert.equal(typeof report.abort.AbortController, "boolean");
});

test("createFormData append get delete", async () => {
  const { createFormData } = await import("../../modules/web/src/browser-apis.js");
  const fd = createFormData();
  fd.append("a", "1");
  fd.append("a", "2");
  assert.equal(fd.get("a"), "1");
  assert.deepEqual(fd.getAll("a"), ["1", "2"]);
  fd.set("a", "x");
  assert.deepEqual(fd.getAll("a"), ["x"]);
  fd.delete("a");
  assert.equal(fd.has("a"), false);
});

test("createBlob text and arrayBuffer", async () => {
  const { createBlob } = await import("../../modules/web/src/browser-apis.js");
  const b = createBlob(["hello"], { type: "text/plain" });
  assert.equal(await b.text(), "hello");
  const ab = await b.arrayBuffer();
  assert.equal(new TextDecoder().decode(ab), "hello");
});

test("createFileReader readAsText", async () => {
  const { createBlob, createFileReader } = await import("../../modules/web/src/browser-apis.js");
  const b = createBlob(["xyz"]);
  const r = createFileReader();
  await new Promise((resolve, reject) => {
    r.addEventListener("load", () => {
      try {
        assert.equal(r.result, "xyz");
        resolve();
      } catch (e) {
        reject(e);
      }
    });
    r.addEventListener("error", () => reject(r.error));
    r.readAsText(b);
  });
});

test("createURLPatternFull named groups", async () => {
  const { createURLPatternFull } = await import("../../modules/web/src/browser-apis.js");
  const p = createURLPatternFull({ pathname: "/users/:id" });
  assert.equal(p.test({ pathname: "/users/42" }), true);
  const m = p.exec({ pathname: "/users/42" });
  assert.equal(m.pathname.groups.id, "42");
  assert.equal(p.test({ pathname: "/nope" }), false);
});

test("installMinimalStreams provides ReadableStream when forced", async () => {
  const { installMinimalStreams } = await import("../../modules/web/src/browser-apis.js");
  // On modern Node, native exists — installer no-ops
  const r = installMinimalStreams(globalThis);
  assert.ok(Array.isArray(r.installed));
  if (typeof ReadableStream === "function") {
    const rs = new ReadableStream({
      start(c) {
        c.enqueue(1);
        c.close();
      }
    });
    const reader = rs.getReader();
    const { value, done } = await reader.read();
    assert.equal(done, false);
    assert.equal(value, 1);
  }
});

test("httpSupport and resolveHttpFetch use native fetch on Node", async () => {
  const { httpSupport, resolveHttpFetch } = await import(
    "../../modules/web/src/browser-apis.js"
  );
  const s = httpSupport();
  assert.equal(typeof s.fetch, "boolean");
  const http = await resolveHttpFetch();
  assert.equal(typeof http.fetch, "function");
  assert.ok(http.source === "native" || http.source === "undici");
});

test("wasmtimeSupport documents non-embedding", async () => {
  const { wasmtimeSupport, tryLoadWasmtime } = await import(
    "../../modules/web/src/browser-apis.js"
  );
  const s = wasmtimeSupport();
  assert.equal(s.wasmtimeEmbedded, false);
  assert.ok(s.wasmtimeReason.includes("Rust"));
  const t = await tryLoadWasmtime();
  assert.equal(t.module, null);
});

test("webSocketSupport probe", async () => {
  const { webSocketSupport } = await import("../../modules/web/src/browser-apis.js");
  const s = webSocketSupport();
  assert.equal(typeof s.WebSocket, "boolean");
});

test("ensurePlatform bootstraps http and wasm engine info", async () => {
  const { ensurePlatform, platformMatrix } = await import(
    "../../modules/web/src/browser-apis.js"
  );
  const report = await ensurePlatform(globalThis, { installPolyfills: true });
  assert.ok(report.runtime);
  assert.ok(report.http === null || report.http.fetch || report.http.error);
  assert.ok(report.wasm);
  assert.ok(report.wasm.engine);
  assert.ok(platformMatrix().node.fetch);
});

test("resolveWasmEngine reports host webassembly", async () => {
  const { resolveWasmEngine } = await import("../../modules/web/src/browser-apis.js");
  const eng = await resolveWasmEngine();
  assert.equal(eng.hostWebAssembly, true);
  assert.equal(typeof eng.runWasi, "function");
});

test("minimal DOM createElement and querySelector", async () => {
  const { createDocument, parseHTML } = await import("../../modules/web/src/browser-apis.js");
  const doc = createDocument();
  const div = doc.createElement("div");
  div.id = "x";
  div.className = "a b";
  div.textContent = "hi";
  doc.body.appendChild(div);
  assert.equal(doc.getElementById("x"), div);
  assert.equal(doc.querySelector("#x").textContent, "hi");
  assert.equal(doc.querySelector(".a").id, "x");
  const doc2 = parseHTML('<p class="t" data-x="1">ok</p>');
  assert.equal(doc2.querySelector("p.t").textContent, "ok");
  assert.equal(doc2.querySelector("[data-x]").getAttribute("data-x"), "1");
});

test("domMinSupport notes non-100 percent", async () => {
  const { domMinSupport } = await import("../../modules/web/src/browser-apis.js");
  const s = domMinSupport();
  assert.ok(s.note.includes("Playwright"));
});

// Vendored Undici declares engines.node >=22.19.
const [major, minor] = process.versions.node.split(".").map(Number);
const undiciUnsupported = major < 22 || (major === 22 && minor < 19);
test("vendored undici loads on Node", { skip: undiciUnsupported && "needs Node 22.19+" }, async () => {
  const { loadVendoredUndici, getUndiciFetch } = await import(
    "../../modules/web/src/browser-apis.js"
  );
  const { module, source } = await loadVendoredUndici();
  assert.ok(module);
  assert.equal(source, "vendored-undici");
  assert.equal(typeof module.fetch, "function");
  assert.equal(typeof module.WebSocket, "function");
  const http = await getUndiciFetch();
  assert.equal(http.source, "vendored-undici");
});

test("webGpuSupport reports no pure-js polyfill", async () => {
  const { webGpuSupport, resolveWebGpu } = await import(
    "../../modules/web/src/browser-apis.js"
  );
  const s = webGpuSupport();
  assert.equal(s.pureJsPolyfill, false);
  assert.equal(typeof s.navigatorGpu, "boolean");
  const r = await resolveWebGpu();
  // On typical Node CI: no adapter
  assert.ok(r.source === null || r.adapter || r.error);
});

test("platformMatrix documents playwright external for node DOM", async () => {
  const { platformMatrix } = await import("../../modules/web/src/browser-apis.js");
  const m = platformMatrix();
  assert.ok(m.node.htmlCssDom.includes("Playwright"));
  assert.ok(m.browser.webGpu.includes("native"));
  assert.ok(m.node.fetch.includes("undici") || m.node.fetch.includes("zero"));
});

test("Dawn/wgpu not internalized", async () => {
  const { webGpuSupport, tryLoadDawn } = await import(
    "../../modules/web/src/browser-apis.js"
  );
  const s = webGpuSupport();
  assert.equal(s.dawnInternalized, false);
  assert.equal(s.wgpuInternalized, false);
  const d = await tryLoadDawn();
  // typically null module in CI without webgpu package
  assert.ok(d.module === null || d.source);
});

test("BroadcastChannel postMessage", async () => {
  const { createBroadcastChannel } = await import("../../modules/web/src/browser-apis.js");
  const a = createBroadcastChannel("t");
  const b = createBroadcastChannel("t");
  const got = new Promise((r) => {
    b.onmessage = (e) => r(e.data);
  });
  a.postMessage({ x: 1 });
  assert.deepEqual(await got, { x: 1 });
  a.close();
  b.close();
});

test("navigator.locks exclusive", async () => {
  const { createLocks } = await import("../../modules/web/src/browser-apis.js");
  const locks = createLocks();
  const order = [];
  await Promise.all([
    locks.request("k", async () => {
      order.push(1);
      await new Promise((r) => setTimeout(r, 5));
      order.push(2);
    }),
    locks.request("k", async () => {
      order.push(3);
    })
  ]);
  assert.deepEqual(order, [1, 2, 3]);
});

test("URLPattern hostname and pathname groups", async () => {
  const { createURLPatternFull } = await import("../../modules/web/src/browser-apis.js");
  const p = createURLPatternFull({ pathname: "/users/:id" });
  const m = p.exec("http://localhost/users/42");
  assert.ok(m);
  assert.equal(m.pathname.groups.id, "42");
});

test("installAll includes new APIs", async () => {
  const g = {};
  const { installAll } = await import("../../modules/web/src/browser-apis.js");
  const { installed } = installAll(g);
  assert.ok(installed.includes("BroadcastChannel") || g.BroadcastChannel);
  assert.ok(g.XMLHttpRequest || installed.includes("XMLHttpRequest"));
});
