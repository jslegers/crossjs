import test from 'node:test';
import assert from 'node:assert/strict';
import { MessageChannel } from 'node:worker_threads';
import { webcrypto } from 'node:crypto';
import * as wasm from '../../src/web/wasm.js';
import * as xhr from '../../src/web/xhr.js';
import * as clone from '../../src/web/structured-clone.js';
import * as eventsource from '../../src/web/eventsource.js';
import * as webgpu from '../../src/web/webgpu.js';
import * as headers from '../../src/web/headers.js';
import * as encoding from '../../src/web/encoding.js';
import * as customElements from '../../src/web/custom-elements.js';
import * as messageChannel from '../../src/web/message-channel.js';
import * as microtask from '../../src/web/queue-microtask.js';
import * as cache from '../../src/web/cache.js';
import * as storage from '../../src/web/storage-persist.js';
import * as performanceApi from '../../src/web/performance-api.js';
import * as cryptoApi from '../../src/web/webcrypto.js';

test('WASI preview1 subset exposes args, environment, stdin/stdout and exit', () => {
  const wasi = wasm.createWasiContext({ args: ['app', 'arg'], env: { MODE: 'test' }, stdin: 'input' });
  const memory = new WebAssembly.Memory({ initial: 1 });
  wasi.setMemory(memory);
  const view = new DataView(memory.buffer);
  assert.equal(wasi.exports.args_sizes_get(0, 4), 0);
  assert.equal(view.getUint32(0, true), 2);
  assert.equal(wasi.exports.args_get(8, 32), 0);
  assert.equal(new TextDecoder().decode(new Uint8Array(memory.buffer, 32, 4)), 'app\0');
  assert.equal(wasi.exports.environ_sizes_get(64, 68), 0);
  assert.equal(view.getUint32(64, true), 1);
  view.setUint32(100, 120, true); view.setUint32(104, 5, true);
  new Uint8Array(memory.buffer).set(new TextEncoder().encode('hello'), 120);
  assert.equal(wasi.exports.fd_write(1, 100, 1, 108), 0);
  assert.equal(wasi.stdout, 'hello');
  view.setUint32(112, 140, true); view.setUint32(116, 5, true);
  assert.equal(wasi.exports.fd_read(0, 112, 1, 124), 0);
  assert.equal(new TextDecoder().decode(new Uint8Array(memory.buffer, 140, 5)), 'input');
  assert.throws(() => wasi.exports.proc_exit(7), e => e.exitCode === 7);
  assert.equal(wasm.wasmSupport({ WebAssembly }).instantiate, true);
  assert.throws(() => wasm.getWebAssembly({}), /unavailable/);
});

test('XMLHttpRequest adapter drives ready states and exposes response headers', async () => {
  const fetcher = async () => new Response('payload', { status: 201, statusText: 'Created', headers: { 'x-result': 'ok' } });
  const XHR = xhr.createXMLHttpRequest(fetcher);
  const request = new XHR();
  const states = [];
  request.onreadystatechange = () => states.push(request.readyState);
  const loaded = new Promise(resolve => { request.onload = resolve; });
  request.open('POST', '/resource');
  request.setRequestHeader('x-test', 'yes');
  await request.send('body');
  await loaded;
  assert.deepEqual(states, [1, 2, 3, 4]);
  assert.equal(request.status, 201);
  assert.equal(request.responseText, 'payload');
  assert.equal(request.getResponseHeader('X-Result'), 'ok');
  assert.match(request.getAllResponseHeaders(), /x-result: ok/i);
  assert.deepEqual(xhr.installXHR({ XMLHttpRequest: function NativeXHR() {} }).installed, []);
});

test('structured clone chooses native and synchronous structured fallback paths', async () => {
  assert.deepEqual(clone.structuredCloneSync({ a: [1] }, {}), { a: [1] });
  assert.deepEqual(clone.structuredCloneSync({ a: 1 }, { structuredClone: globalThis.structuredClone }), { a: 1 });
  const fallbackTarget = { MessageChannel };
  const copy = clone.structuredClonePolyfill({ nested: true }, undefined, fallbackTarget);
  assert.equal(copy instanceof Promise, false);
  assert.deepEqual(copy, { nested: true });
  assert.throws(() => clone.structuredClonePolyfill({ a: 1 }, { transfer: [{}] }, {}), /transfer list/i);
  const cyclic = {}; cyclic.self = cyclic;
  const cyclicCopy = clone.structuredCloneSync(cyclic, {});
  assert.equal(cyclicCopy.self, cyclicCopy);
  assert.equal(clone.structuredCloneSupport({}).native, false);
});

test('EventSource parses named events, IDs and data lines', async () => {
  const source = eventsource.createEventSource('/events', { reconnect: false, fetch: async () => new Response('id: 9\nevent: update\ndata: one\ndata: two\n\ndata: done\n\n', { headers: { 'content-type': 'text/event-stream' } }) });
  const received = [];
  source.addEventListener('update', e => received.push([e.data, e.lastEventId]));
  source.onmessage = e => received.push([e.data, e.lastEventId]);
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.deepEqual(received, [['one\ntwo', '9'], ['done', '9']]);
  assert.equal(source.readyState, 2);
  source.close();
  assert.equal(source.readyState, 2);
  assert.deepEqual(eventsource.installEventSource({ EventSource: function Native() {} }).installed, []);
});

test('WebGPU reports native adapters and cleanly describes unavailable optional Dawn', async () => {
  const gpu = { requestAdapter: async () => ({ requestDevice: async d => ({ descriptor: d }) }) };
  const target = { navigator: { gpu } };
  assert.equal(webgpu.webGpuSupport(target).navigatorGpu, true);
  const resolved = await webgpu.resolveWebGpu(target, { tryDawn: false });
  assert.equal(resolved.source, 'native');
  assert.deepEqual((await webgpu.requestWebGpuDevice(resolved.adapter, { label: 'test' })).descriptor, { label: 'test' });
  await assert.rejects(webgpu.requestWebGpuDevice(null), /Invalid WebGPU adapter/);
  assert.equal((await webgpu.resolveWebGpu({}, { tryDawn: false })).source, null);
  const dawnInstall = await webgpu.installDawnGpu({});
  assert.equal(typeof dawnInstall.installed, "boolean");
  if (dawnInstall.installed) assert.equal(dawnInstall.kind, "dawn-node");
  else assert.match(dawnInstall.error, /Dawn|WebGPU|binary/i);
});

test('Headers validates tokens and values and preserves iterable behavior', () => {
  const h = headers.createHeaders([['X-Mode', ' test '], ['x-mode', 'two']]);
  assert.equal(h.get('X-MODE'), 'test, two');
  assert.equal(h.has('x-mode'), true);
  h.set('x-mode', 'three');
  assert.deepEqual([...h], [['x-mode', 'three']]);
  const seen = []; h.forEach((v, k) => seen.push([k, v]));
  assert.deepEqual(seen, [['x-mode', 'three']]);
  assert.throws(() => h.set('bad header', 'x'), TypeError);
  assert.throws(() => h.set('x-good', 'bad\nvalue'), TypeError);
  assert.deepEqual(h.getSetCookie(), []);
  assert.deepEqual(headers.installHeaders({ Headers: globalThis.Headers }).installed, []);
});

test('Encoding adapters handle Unicode and install only missing globals', () => {
  const encoder = encoding.createTextEncoder();
  const bytes = encoder.encode('CrossJS 🌍');
  assert.equal(new TextDecoder().decode(bytes), 'CrossJS 🌍');
  assert.equal(encoder.encodeInto('abc', new Uint8Array(2)).written, 2);
  const decoder = encoding.createTextDecoder('utf-8', { fatal: true });
  assert.equal(decoder.decode(bytes), 'CrossJS 🌍');
  assert.equal(encoding.encodingSupport({}).TextEncoder, false);
  const target = {};
  const installed = encoding.installEncoding(target);
  assert.deepEqual(installed.installed, ['TextEncoder', 'TextDecoder']);
  assert.equal(new target.TextDecoder().decode(new target.TextEncoder().encode('ok')), 'ok');
});

test('Custom element registry resolves waiters and rejects duplicate definitions', async () => {
  const registry = customElements.createCustomElementRegistry();
  class Widget {}
  const waiting = registry.whenDefined('x-widget');
  registry.define('x-widget', Widget);
  assert.equal(await waiting, Widget);
  assert.equal(registry.get('X-WIDGET'), Widget);
  assert.equal(await registry.whenDefined('x-widget'), Widget);
  assert.throws(() => registry.define('x-widget', class {}), /already defined/);
  const host = {};
  const root = customElements.attachShadow(host, { mode: 'open' });
  assert.equal(host.shadowRoot, root);
  root.appendChild({ nodeName: 'span' });
  assert.equal(root.childNodes.length, 1);
  const closed = {};
  customElements.attachShadow(closed, { mode: 'closed' });
  assert.equal(closed.shadowRoot, null);
});

test('MessageChannel fallback delivers asynchronously and supports listeners', async () => {
  const { port1, port2 } = messageChannel.createMessageChannel();
  const got = new Promise(resolve => port2.addEventListener('message', e => resolve(e.data)));
  port1.postMessage({ value: 3 });
  assert.deepEqual(await got, { value: 3 });
  const target = {};
  assert.deepEqual(messageChannel.installMessageChannel(target).installed, ['MessageChannel']);
  assert.equal(typeof new target.MessageChannel().port1.postMessage, 'function');
  port1.close();
  port2.close();
});

test('queueMicrotask selects native and Promise fallback paths', async () => {
  const target = {};
  assert.equal(microtask.queueMicrotaskSupport(target).queueMicrotask, false);
  const queue = microtask.getQueueMicrotask(target);
  const order = [];
  queue(() => order.push('microtask'));
  order.push('sync');
  await Promise.resolve();
  assert.deepEqual(order, ['sync', 'microtask']);
  assert.deepEqual(microtask.installQueueMicrotask(target).installed, ['queueMicrotask']);
  assert.equal(microtask.getQueueMicrotask({ queueMicrotask: fn => fn() }) instanceof Function, true);
});

test('Cache adapter delegates all supported operations and validates input', async () => {
  const calls = [];
  const adapter = cache.createCacheAdapter({
    match: async k => { calls.push(['match', k]); return 'cached'; },
    put: async (k, v) => calls.push(['put', k, v]),
    delete: async k => { calls.push(['delete', k]); return true; },
    keys: async () => ['a']
  });
  assert.equal(await adapter.match('a'), 'cached');
  await adapter.put('a', 'v');
  assert.equal(await adapter.delete('a'), true);
  assert.deepEqual(await adapter.keys(), ['a']);
  assert.equal(calls.length, 3);
  await assert.rejects(cache.openCache({}, 'x'), /unavailable/);
  assert.deepEqual(await cache.openCache({ open: async () => ({ match: async () => 1 }) }, 'x').then(x => x.match('k')), 1);
});

test('Storage persistence memory adapter follows Web Storage semantics', () => {
  const s = storage.createMemoryStoragePersist();
  assert.equal(s.length, 0);
  assert.equal(s.getItem('missing'), null);
  s.setItem(1, 2); s.setItem('x', true);
  assert.equal(s.getItem('1'), '2');
  assert.equal(s.length, 2);
  assert.equal(s.key(0), '1');
  s.removeItem('1');
  assert.equal(s.length, 1);
  s.clear();
  assert.equal(s.length, 0);
  const target = {};
  assert.deepEqual(storage.installStorage(target).installed, ['localStorage', 'sessionStorage']);
});

test('Performance fallback records marks and computes measures', () => {
  const perf = performanceApi.createPerformance();
  perf.mark('start');
  const measure = perf.measure('elapsed', 'start');
  assert.equal(measure.name, 'elapsed');
  assert.equal(measure.entryType, 'measure');
  assert.ok(measure.duration >= 0);
  assert.deepEqual(perf.getEntriesByType('mark'), []);
  perf.clearMarks();
  const target = {};
  assert.deepEqual(performanceApi.installPerformance(target).installed, ['performance']);
  assert.equal(typeof target.performance.now, 'function');
});

test('WebCrypto adapter reports capabilities and exposes native subtle crypto', async () => {
  const target = { crypto: webcrypto };
  const support = cryptoApi.webCryptoSupport(target);
  assert.equal(support.subtle, true);
  assert.equal(cryptoApi.getCrypto(target), webcrypto);
  const adapter = cryptoApi.createWebCryptoAdapter(target);
  const bytes = new Uint8Array(8);
  adapter.getRandomValues(bytes);
  assert.equal(bytes.length, 8);
  assert.equal(adapter.subtle, webcrypto.subtle);
  assert.equal((await cryptoApi.ensureWebCrypto(target)).source, 'native');
  assert.equal((await cryptoApi.ensureWebCrypto({})).source, 'node:crypto.webcrypto');
});

import * as nodeAdapters from '../../src/web/node-adapters.js';
import * as workerNode from '../../src/web/worker-node.js';
import * as observers from '../../src/web/observers.js';
import * as traversal from '../../src/web/dom-traversal.js';
import * as streamsMin from '../../src/web/streams-min.js';
import * as base64 from '../../src/web/base64.js';
import * as abortApi from '../../src/web/abort.js';
import * as blobApi from '../../src/web/blob.js';
import urlPolyfill from '../../src/web/polyfills/url.mjs';

test('Node adapters report host capabilities and create an isolated compatibility global', () => {
  assert.equal(nodeAdapters.isNode(), true);
  assert.equal(nodeAdapters.getRuntimeGlobal(), globalThis);
  const compat = nodeAdapters.createNodeCompatGlobal({ fetch, Headers, URL, WebAssembly, TextEncoder });
  assert.equal(compat.fetch, fetch);
  assert.equal(compat.Headers, Headers);
  assert.equal(Object.isFrozen(compat), true);
  const report = nodeAdapters.runtimeReport(globalThis);
  assert.equal(report.isNode, true);
  assert.equal(report.hasFetch, typeof fetch === 'function');
  assert.equal(nodeAdapters.runtimeReport({}).hasFetch, false);
});

test('Node worker bridge forwards messages and terminates cleanly', async () => {
  const worker = await workerNode.createNodeWorker(new URL('./worker-fixture.mjs', import.meta.url));
  const received = new Promise((resolve, reject) => {
    worker.onmessage = event => resolve(event.data);
    worker.onerror = reject;
  });
  worker.postMessage('hello');
  assert.deepEqual(await received, { echo: 'hello', thread: true });
  await worker.terminate();
  assert.match(workerNode.installWorker({}).note, /createNodeWorker/);
  assert.deepEqual(workerNode.installWorker({ Worker: function NativeWorker() {} }).installed, []);
});

test('Observer adapters notify asynchronously and support disconnect/takeRecords', async () => {
  const mutationRecords = [];
  const mutation = observers.createMutationObserver(records => mutationRecords.push(...records));
  mutation.observe({}, { childList: true });
  mutation._notify('childList', 'node');
  assert.equal(mutation.takeRecords().length, 1);
  await Promise.resolve();
  assert.equal(mutationRecords.length, 1);
  mutation.disconnect();
  const resizeRecords = [];
  const resize = observers.createResizeObserver(records => resizeRecords.push(...records));
  resize.observe('box');
  const intersectionRecords = [];
  const intersection = observers.createIntersectionObserver(records => intersectionRecords.push(...records), { threshold: [0, 1] });
  intersection.observe('target');
  await Promise.resolve();
  assert.equal(resizeRecords[0].contentRect.width, 0);
  assert.equal(intersectionRecords[0].isIntersecting, true);
  intersection.disconnect();
  const performance = observers.createPerformanceObserver(() => {});
  performance.observe({ entryTypes: ['measure'] });
  assert.deepEqual(performance.takeRecords(), []);
  assert.equal(observers.installObservers({}).installed.length, 4);
});

test('DOM traversal helpers support native and fallback ancestor matching', () => {
  const root = { nodeType: 1, matches: selector => selector === '.root', parentElement: null };
  const child = { nodeType: 1, matches: selector => selector === '.child', parentElement: root };
  assert.equal(traversal.matches(child, '.child'), true);
  assert.equal(traversal.closest(child, '.root'), root);
  assert.equal(traversal.closest(child, '.missing'), null);
  assert.deepEqual(traversal.querySelectorAll({ querySelectorAll: () => ['a', 'b'] }, '*'), ['a', 'b']);
  assert.throws(() => traversal.matches(null, '*'), TypeError);
  assert.deepEqual(traversal.installDOMTraversal({}).skipped, ['Element']);
});

test('Minimal Streams support pull, cancel, write, transform and queue strategies', async () => {
  const chunks = [1, 2];
  const readable = new streamsMin.ReadableStream({ pull(controller) { if (chunks.length) controller.enqueue(chunks.shift()); else controller.close(); } });
  const reader = readable.getReader();
  assert.deepEqual(await reader.read(), { value: 1, done: false });
  assert.deepEqual(await reader.read(), { value: 2, done: false });
  await reader.cancel('stop');
  assert.deepEqual(await reader.read(), { value: undefined, done: true });
  const written = [];
  const writable = new streamsMin.WritableStream({ write: value => written.push(value), close: () => written.push('closed') });
  const writer = writable.getWriter();
  await writer.write('x'); await writer.close();
  assert.deepEqual(written, ['x', 'closed']);
  const transform = new streamsMin.TransformStream({ transform(value, controller) { controller.enqueue(value * 2); } });
  const writer2 = transform.writable.getWriter();
  await writer2.write(4); await writer2.close();
  const reader2 = transform.readable.getReader();
  assert.deepEqual(await reader2.read(), { value: 8, done: false });
  assert.equal(new streamsMin.CountQueuingStrategy({ highWaterMark: 3 }).size('x'), 1);
  assert.equal(new streamsMin.ByteLengthQueuingStrategy().size(new Uint8Array(4)), 4);
  assert.deepEqual(streamsMin.installMinimalStreams({}).installed, ['ReadableStream', 'WritableStream', 'TransformStream', 'CountQueuingStrategy', 'ByteLengthQueuingStrategy']);
});

test('Base64 helpers encode and decode UTF-8 bytes and browser-compatible ASCII', () => {
  assert.equal(base64.btoaPolyfill('CrossJS'), 'Q3Jvc3NKUw==');
  assert.equal(base64.atobPolyfill('Q3Jvc3NKUw=='), 'CrossJS');
  const target = {};
  assert.deepEqual(base64.installBase64(target).installed, ['btoa', 'atob']);
  assert.equal(target.atob(target.btoa('ok')), 'ok');
});

test('Abort adapters expose static constructors and first-reason semantics', async () => {
  const target = {};
  const installed = abortApi.installAbort(target);
  assert.ok(installed.installed.includes('AbortController'));
  const immediate = target.AbortSignal.abort('stop');
  assert.equal(immediate.aborted, true);
  assert.equal(immediate.reason, 'stop');
  const controller = new target.AbortController();
  controller.abort('first'); controller.abort('second');
  assert.equal(controller.signal.reason, 'first');
  assert.throws(() => controller.signal.throwIfAborted(), e => e === 'first');
  const timed = target.AbortSignal.timeout(1);
  await new Promise(resolve => setTimeout(resolve, 5));
  assert.equal(timed.aborted, true);
});

test('Blob and File adapters preserve bytes, slices and metadata', async () => {
  const target = {};
  blobApi.installBlob(target);
  const blob = blobApi.createBlob(['hello', ' world'], { type: 'text/plain' });
  assert.equal(blob.size, 11);
  assert.equal(blob.type, 'text/plain');
  assert.equal(await blob.text(), 'hello world');
  assert.equal(await blob.slice(0, 5).text(), 'hello');
  const file = blobApi.createFile(['data'], 'sample.txt', { lastModified: 10 });
  assert.equal(file.name, 'sample.txt');
  assert.equal(file.lastModified, 10);
  assert.equal(await file.text(), 'data');
  const reader = blobApi.createFileReader();
  const read = new Promise(resolve => { reader.onload = () => resolve(reader.result); });
  reader.readAsText(file);
  assert.equal(await read, 'data');
  assert.ok(blobApi.installBlob({}).installed.includes('Blob'));
});

test('URL fallback handles search params, relative resolution and malformed hosts', () => {
  const params = new urlPolyfill.URLSearchParams('a=1&a=2&space=hello+world');
  assert.deepEqual(params.getAll('a'), ['1', '2']);
  params.set('a', '3');
  assert.equal(params.toString(), 'a=3&space=hello+world');
  const url = new urlPolyfill.URL('../path?q=1', 'https://example.test/base/page');
  assert.equal(url.href, 'https://example.test/path?q=1');
  assert.throws(() => new urlPolyfill.URL('https://bad host/'), TypeError);
});
